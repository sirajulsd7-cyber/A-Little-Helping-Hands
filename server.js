import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = __dirname;
const MAX_BODY_BYTES = 32 * 1024;
const EMAIL_TIMEOUT_MS = 10_000;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 10;
const RATE_LIMIT_MAX_ENTRIES = 1000;

function loadDotEnv() {
  const envPath = path.join(ROOT_DIR, ".env");
  if (!fs.existsSync(envPath)) return;

  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex <= 0) continue;

    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

loadDotEnv();

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || "0.0.0.0";
const TRUST_PROXY = process.env.TRUST_PROXY === "true";

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
};

const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "DENY",
  "Content-Security-Policy":
    "default-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; script-src 'self'; connect-src 'self'; base-uri 'self'; form-action 'self'",
};

const BLOCKED_PREFIXES = ["/docs/", "/scripts/", "/design/", "/node_modules/"];
const BLOCKED_FILES = new Set([
  "/server.js",
  "/package.json",
  "/package-lock.json",
  "/netlify.toml",
  "/agents.md",
  "/claude.md",
  "/readme.md",
]);

const bookingRateBuckets = new Map();

function getClientIp(req) {
  if (TRUST_PROXY) {
    const forwarded = req.headers["x-forwarded-for"];
    if (typeof forwarded === "string" && forwarded.trim()) {
      return forwarded.split(",")[0].trim();
    }
  }
  return req.socket?.remoteAddress || "unknown";
}

function isRateLimited(ip, now = Date.now()) {
  if (bookingRateBuckets.size > RATE_LIMIT_MAX_ENTRIES) {
    for (const [key, entry] of bookingRateBuckets) {
      if (now >= entry.resetAt) bookingRateBuckets.delete(key);
    }
  }

  const entry = bookingRateBuckets.get(ip);
  if (!entry || now >= entry.resetAt) {
    bookingRateBuckets.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }

  if (entry.count >= RATE_LIMIT_MAX_REQUESTS) {
    return true;
  }

  entry.count += 1;
  return false;
}

function parseRequestPathname(req) {
  try {
    const url = new URL(req.url || "/", "http://localhost");
    return decodeURIComponent(url.pathname);
  } catch {
    return null;
  }
}

function normalizeStaticPath(pathname) {
  if (!pathname || pathname.includes("\0")) return null;
  const slashed = pathname.replace(/\\/g, "/");
  const normalized = path.posix.normalize(slashed);
  if (!normalized.startsWith("/")) return null;
  return normalized === "/" ? "/index.html" : normalized;
}

function isBlockedStaticPath(cleanPath) {
  const lower = cleanPath.toLowerCase();
  if (BLOCKED_FILES.has(lower)) return true;
  if (BLOCKED_PREFIXES.some((prefix) => lower.startsWith(prefix))) return true;
  return lower
    .split("/")
    .some((segment) => segment.length > 0 && segment.startsWith("."));
}

function readFormBody(req) {
  return new Promise((resolve, reject) => {
    const contentType = String(req.headers["content-type"] || "")
      .split(";")[0]
      .trim()
      .toLowerCase();
    if (contentType && contentType !== "application/x-www-form-urlencoded") {
      reject(new Error("unsupported_media_type"));
      return;
    }

    const chunks = [];
    let totalBytes = 0;
    let settled = false;

    const fail = (err) => {
      if (settled) return;
      settled = true;
      reject(err);
    };

    req.on("data", (chunk) => {
      totalBytes += chunk.length;
      if (totalBytes > MAX_BODY_BYTES) {
        fail(new Error("payload_too_large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on("end", () => {
      if (settled) return;
      settled = true;
      const raw = Buffer.concat(chunks).toString("utf8");
      resolve(new URLSearchParams(raw));
    });

    req.on("error", fail);
  });
}

function sanitizeLine(value) {
  return String(value ?? "")
    .replace(/[\r\n]+/g, " ")
    .trim();
}

function validateBookingFields(fields) {
  const name = sanitizeLine(fields.get("name"));
  const phone = sanitizeLine(fields.get("phone"));
  const address = sanitizeLine(fields.get("address"));
  const details = String(fields.get("details") ?? "");
  const consent = sanitizeLine(fields.get("consent"));

  if (name.length < 2 || name.length > 80) return "missing_or_invalid_name";

  const phoneDigits = phone.replace(/[^0-9]/g, "").length;
  if (
    !phone ||
    phone.length > 30 ||
    !/^[0-9+()\- ]+$/.test(phone) ||
    phoneDigits < 10
  ) {
    return "invalid_phone";
  }

  if (address.length < 5 || address.length > 160) {
    return "missing_or_invalid_address";
  }

  if (details.length > 500) return "details_too_long";
  if (!consent) return "missing_consent";

  return null;
}

function buildEmailText(fields) {
  const services =
    sanitizeLine(fields.get("services_readable")) ||
    sanitizeLine(fields.get("service_name")) ||
    sanitizeLine(fields.get("service")) ||
    sanitizeLine(fields.get("services")) ||
    "Not specified";
  const total =
    sanitizeLine(fields.get("estimated_total")) ||
    sanitizeLine(fields.get("service_price"));
  const preferredDay =
    sanitizeLine(fields.get("preferred_day")) ||
    sanitizeLine(fields.get("date")) ||
    "Flexible";
  const timeWindow = sanitizeLine(fields.get("time_window"));
  const snowfall =
    sanitizeLine(fields.get("snowfall_request")) === "yes" ? "Yes" : "No";
  const details = (fields.get("details") || "").trim() || "None";

  const lines = [
    "New booking request — Un Petit Coup de Main",
    "",
    `Name: ${sanitizeLine(fields.get("name"))}`,
    `Phone: ${sanitizeLine(fields.get("phone"))}`,
    `Address: ${sanitizeLine(fields.get("address"))}`,
    "",
    `Services: ${services}`,
    ...(total ? [`Estimated total: $${total}`] : []),
    `Preferred day: ${preferredDay}`,
    ...(timeWindow ? [`Time window: ${timeWindow}`] : []),
    `Snowfall request: ${snowfall}`,
    "",
    `Details: ${details}`,
  ];

  return lines.join("\n");
}

async function sendBookingEmail(fields) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  const to = process.env.NOTIFY_TO_EMAIL;

  if (!apiKey || !from || !to) {
    throw new Error("missing_email_env");
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject: "New booking request — Un Petit Coup de Main",
      text: buildEmailText(fields),
    }),
    signal: AbortSignal.timeout(EMAIL_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(`email_provider_status_${response.status}`);
  }
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    ...SECURITY_HEADERS,
    "Content-Type": "application/json; charset=utf-8",
  });
  res.end(JSON.stringify(payload));
}

function escapeHtmlText(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function sendNoJsErrorPage(res, statusCode, title, message) {
  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtmlText(title)} — Un Petit Coup de Main</title>
    <link rel="icon" href="assets/favicon.svg" type="image/svg+xml" />
    <link rel="stylesheet" href="css/tokens.css" />
    <link rel="stylesheet" href="css/styles.css" />
    <link
      href="https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,800;0,900;1,900&family=Inter:wght@400;500;600&display=swap"
      rel="stylesheet"
    />
  </head>
  <body>
    <main class="section section-ice thank-you-main">
      <div class="content-max thank-you-container">
        <div class="result-panel result-error" role="alert">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" />
            <line x1="12" y1="9" x2="12" y2="13" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
          <div>
            <h3>${escapeHtmlText(title)}</h3>
            <p>${escapeHtmlText(message)}</p>
            <a class="btn btn-primary" href="/#book">Back to the form</a>
          </div>
        </div>
      </div>
    </main>
  </body>
</html>`;

  res.writeHead(statusCode, {
    ...SECURITY_HEADERS,
    "Content-Type": "text/html; charset=utf-8",
  });
  res.end(html);
}

function sendBookingError(res, isNoJsFallback, statusCode, errorCode, title, message) {
  if (isNoJsFallback) {
    return sendNoJsErrorPage(res, statusCode, title, message);
  }
  return sendJson(res, statusCode, { ok: false, error: errorCode });
}

async function handleBookingPost(req, res, pathname) {
  const isNoJsFallback = pathname === "/gracias.html";

  if (isRateLimited(getClientIp(req))) {
    console.warn("booking: rate limited");
    return sendBookingError(
      res,
      isNoJsFallback,
      429,
      "rate_limited",
      "Too many requests.",
      "Please wait a few minutes before sending another request."
    );
  }

  let fields;
  try {
    fields = await readFormBody(req);
  } catch (err) {
    const status =
      err.message === "payload_too_large"
        ? 413
        : err.message === "unsupported_media_type"
        ? 415
        : 400;
    console.error(`booking: invalid request (${err.message})`);
    return sendBookingError(
      res,
      isNoJsFallback,
      status,
      err.message,
      "Your request couldn't be sent.",
      "Please check your form details and try again."
    );
  }

  // Honeypot triggered: pretend success so bots do not retry.
  if ((fields.get("bot-field") || "").trim() !== "") {
    console.info("booking: honeypot ignored");
    if (isNoJsFallback) {
      res.writeHead(303, { ...SECURITY_HEADERS, Location: "/gracias.html" });
      return res.end();
    }
    return sendJson(res, 200, { ok: true });
  }

  const validationError = validateBookingFields(fields);
  if (validationError) {
    console.warn("booking: validation failed");
    return sendBookingError(
      res,
      isNoJsFallback,
      400,
      validationError,
      "Please check your details.",
      "Make sure your name, valid phone number, address, and consent checkbox are filled in."
    );
  }

  try {
    await sendBookingEmail(fields);
    console.info("booking: email sent");
    if (isNoJsFallback) {
      res.writeHead(303, { ...SECURITY_HEADERS, Location: "/gracias.html" });
      return res.end();
    }
    return sendJson(res, 200, { ok: true });
  } catch (err) {
    console.error(`booking: email failed (${err.message})`);
    return sendBookingError(
      res,
      isNoJsFallback,
      502,
      "email_failed",
      "Your request didn't go through.",
      "Check your connection and try again in a moment."
    );
  }
}

function serveStatic(req, res, pathname) {
  const cleanPath = normalizeStaticPath(pathname);
  if (!cleanPath) {
    res.writeHead(400, SECURITY_HEADERS);
    return res.end("Bad request");
  }

  if (isBlockedStaticPath(cleanPath)) {
    res.writeHead(404, SECURITY_HEADERS);
    return res.end("Not found");
  }

  const resolved = path.resolve(ROOT_DIR, `.${cleanPath}`);
  if (!resolved.startsWith(ROOT_DIR + path.sep)) {
    res.writeHead(403, SECURITY_HEADERS);
    return res.end("Forbidden");
  }

  fs.stat(resolved, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, SECURITY_HEADERS);
      return res.end("Not found");
    }

    const ext = path.extname(resolved).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";

    res.writeHead(200, {
      ...SECURITY_HEADERS,
      "Content-Type": contentType,
      "Content-Length": stats.size,
    });

    if (req.method === "HEAD") {
      return res.end();
    }

    fs.createReadStream(resolved).pipe(res);
  });
}

const server = http.createServer((req, res) => {
  const pathname = parseRequestPathname(req);
  if (pathname === null) {
    res.writeHead(400, SECURITY_HEADERS);
    return res.end("Bad request");
  }

  if (
    req.method === "POST" &&
    (pathname === "/" ||
      pathname === "/index.html" ||
      pathname === "/gracias.html" ||
      pathname === "/api/book")
  ) {
    return handleBookingPost(req, res, pathname);
  }

  if (req.method === "GET" || req.method === "HEAD") {
    return serveStatic(req, res, pathname);
  }

  res.writeHead(405, SECURITY_HEADERS);
  res.end("Method not allowed");
});

server.requestTimeout = 15_000;
server.headersTimeout = 10_000;

server.listen(PORT, HOST, () => {
  console.info(`Server listening on http://${HOST}:${PORT}`);
});
