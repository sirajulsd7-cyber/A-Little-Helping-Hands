import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = __dirname;
const MAX_BODY_BYTES = 32 * 1024;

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

const BLOCKED_PREFIXES = [
  "/.",
  "/docs/",
  "/scripts/",
  "/design/",
  "/node_modules/",
];
const BLOCKED_FILES = new Set([
  "/server.js",
  "/package.json",
  "/package-lock.json",
  "/netlify.toml",
  "/AGENTS.md",
  "/CLAUDE.md",
  "/README.md",
]);

function readFormBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let totalBytes = 0;

    req.on("data", (chunk) => {
      totalBytes += chunk.length;
      if (totalBytes > MAX_BODY_BYTES) {
        reject(new Error("payload_too_large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8");
      resolve(new URLSearchParams(raw));
    });

    req.on("error", reject);
  });
}

function buildEmailText(fields) {
  const services =
    fields.get("services_readable") ||
    fields.get("service_name") ||
    fields.get("service") ||
    fields.get("services") ||
    "Not specified";
  const total =
    fields.get("estimated_total") || fields.get("service_price") || "";
  const preferredDay =
    fields.get("preferred_day") || fields.get("date") || "Flexible";
  const timeWindow = fields.get("time_window") || "";
  const snowfall = fields.get("snowfall_request") === "yes" ? "Yes" : "No";
  const details = (fields.get("details") || "").trim() || "None";

  const lines = [
    "New booking request — Un Petit Coup de Main",
    "",
    `Name: ${fields.get("name") || ""}`,
    `Phone: ${fields.get("phone") || ""}`,
    `Address: ${fields.get("address") || ""}`,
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

async function handleBookingPost(req, res, pathname) {
  const isNoJsFallback = pathname === "/gracias.html";

  let fields;
  try {
    fields = await readFormBody(req);
  } catch (err) {
    const status = err.message === "payload_too_large" ? 413 : 400;
    console.error(`booking: invalid request (${err.message})`);
    return sendJson(res, status, { ok: false });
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

  const name = (fields.get("name") || "").trim();
  const phone = (fields.get("phone") || "").trim();
  const address = (fields.get("address") || "").trim();
  const consent = fields.get("consent");

  if (!name || !phone || !address || !consent) {
    console.warn("booking: validation failed");
    return sendJson(res, 400, { ok: false, error: "missing_required_fields" });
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
    return sendJson(res, 502, { ok: false });
  }
}

function serveStatic(req, res, pathname) {
  const cleanPath = pathname === "/" ? "/index.html" : pathname;

  if (
    BLOCKED_FILES.has(cleanPath) ||
    BLOCKED_PREFIXES.some((prefix) => cleanPath.startsWith(prefix))
  ) {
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
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  const pathname = decodeURIComponent(url.pathname);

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

server.listen(PORT, HOST, () => {
  console.info(`Server listening on http://${HOST}:${PORT}`);
});
