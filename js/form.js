import {
  AVAILABILITY,
  CALLBACK_HOURS,
  SERVICE_AREA,
} from "./site-config.js";
import { iconMarkup } from "./icons.js";
import {
  bookingState,
  getEstimatedTotal,
  getSelectedServices,
  hasTypedDetails,
  hasWinterService,
  notify,
  resetAllBookingData,
} from "./booking-store.js";

const DEFAULT_WINDOWS = [
  "After school",
  "Weekend morning",
  "Weekend afternoon",
];
const FLEXIBLE_WINDOW = "I'm flexible";

const MESSAGES = {
  required: "This field is required.",
  phone: "Please enter a valid phone number.",
  consent: "Please agree to send your request.",
  outOfArea: "Sorry, I only help close to home for now.",
  areaOk: "Great, you're in my area!",
};

const panelEl = document.getElementById("booking-panel");
const netlifyForm = document.getElementById("booking-form");
const bookSection = document.getElementById("book");

// Hide the no-JS fallback form visually when JS is active, while keeping it in
// the DOM for Netlify Forms submission.
if (bookSection) {
  bookSection.classList.add("js-enhanced-hidden");
}

let showLeaveConfirm = false;
let isSending = false;
let lastTriggerEl = null;
let fieldErrors = {};
let touchedFields = new Set();

function escapeHTML(value) {
  const div = document.createElement("div");
  div.textContent = String(value ?? "");
  return div.innerHTML;
}

function toISODate(date) {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function getAvailableDays() {
  const maxDays = Number(AVAILABILITY?.maxDaysAhead) || 14;
  const busy = new Set(Array.isArray(AVAILABILITY?.busyDates) ? AVAILABILITY.busyDates : []);
  const weekdayWindows = AVAILABILITY?.weekdayWindows || null;
  const days = [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < maxDays; i += 1) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const iso = toISODate(d);
    if (busy.has(iso)) continue;

    const weekday = d.getDay();
    if (weekdayWindows) {
      const configured = weekdayWindows[weekday];
      if (!Array.isArray(configured) || configured.length === 0) continue;
    }

    days.push({
      iso,
      weekday,
      dayName: d.toLocaleDateString("en-US", { weekday: "short" }),
      dateLabel: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    });
  }
  return days;
}

function getWindowsForDay(isoDay) {
  if (!isoDay || isoDay === "snowfall" || isoDay === "flexible") {
    return [FLEXIBLE_WINDOW];
  }
  const weekdayWindows = AVAILABILITY?.weekdayWindows || null;
  if (!weekdayWindows) {
    return [...DEFAULT_WINDOWS, FLEXIBLE_WINDOW];
  }
  const d = new Date(`${isoDay}T00:00:00`);
  const configured = weekdayWindows[d.getDay()];
  const list = Array.isArray(configured) ? configured : [];
  return list.includes(FLEXIBLE_WINDOW) ? list : [...list, FLEXIBLE_WINDOW];
}

function isWhenValid() {
  const { day, window: win } = bookingState.when;
  if (day === "snowfall") return true;
  if (win === FLEXIBLE_WINDOW) return true;
  return Boolean(day && win);
}

function checkServiceArea(address) {
  if (!Array.isArray(SERVICE_AREA) || SERVICE_AREA.length === 0) {
    return { checked: false, ok: true };
  }
  const normalized = address.toUpperCase().replace(/\s+/g, "");
  const ok = SERVICE_AREA.some((prefix) => {
    const p = String(prefix).toUpperCase().replace(/\s+/g, "");
    return p && normalized.includes(p);
  });
  return { checked: true, ok };
}

function cleanedPhoneDigitCount(value) {
  return value.replace(/[^0-9]/g, "").length;
}

function isValidPhoneFormat(value) {
  return /^[0-9+()\- ]+$/.test(value.trim());
}

function validateField(fieldName) {
  const { name, phone, address, details, consent } = bookingState.you;
  if (fieldName === "name") {
    const v = name.trim();
    if (v.length < 2 || v.length > 80) return MESSAGES.required;
    return "";
  }
  if (fieldName === "phone") {
    const v = phone.trim();
    if (!v) return MESSAGES.required;
    if (!isValidPhoneFormat(v) || cleanedPhoneDigitCount(v) < 10) {
      return MESSAGES.phone;
    }
    return "";
  }
  if (fieldName === "address") {
    const v = address.trim();
    if (v.length < 5 || v.length > 160) return MESSAGES.required;
    const area = checkServiceArea(v);
    bookingState.you.areaOk = area.ok;
    if (area.checked && !area.ok) return MESSAGES.outOfArea;
    return "";
  }
  if (fieldName === "details") {
    if (details.length > 500) return "Maximum 500 characters.";
    return "";
  }
  if (fieldName === "consent") {
    if (!consent) return MESSAGES.consent;
    return "";
  }
  return "";
}

function isYouValid() {
  const requiredFields = ["name", "phone", "address", "consent"];
  return requiredFields.every((f) => validateField(f) === "");
}

function renderStepper() {
  const current = bookingState.step;
  const steps = [
    { id: "services", label: "Services", completed: true },
    { id: "when", label: "When", completed: current === "you" || current === "review" },
    { id: "you", label: "You", completed: current === "review" },
    { id: "review", label: "Review", completed: false },
  ];

  return `
    <nav class="panel-stepper" aria-label="Booking progress">
      ${steps
        .map((s, idx) => {
          const isCurrent = s.id === current;
          const canTap = s.completed && current !== "result";
          const sep = idx < steps.length - 1 ? `<span class="stepper-sep" aria-hidden="true">→</span>` : "";
          if (canTap) {
            return `<button type="button" class="stepper-item is-completed" data-step-jump="${s.id}">${escapeHTML(s.label)}</button>${sep}`;
          }
          return `<span class="stepper-item${isCurrent ? " is-current" : ""}"${isCurrent ? ' aria-current="step"' : ""}>${escapeHTML(s.label)}</span>${sep}`;
        })
        .join("")}
    </nav>`;
}

function renderWhenStep() {
  const days = getAvailableDays();
  const hasWinter = hasWinterService();
  const isSnowfall = bookingState.when.day === "snowfall";

  if (days.length === 0 && !isSnowfall && bookingState.when.window !== FLEXIBLE_WINDOW) {
    bookingState.when.day = "flexible";
    bookingState.when.window = FLEXIBLE_WINDOW;
  }

  const windows = getWindowsForDay(bookingState.when.day);
  const canContinue = isWhenValid();

  const dayPickerHTML =
    days.length === 0
      ? `<p class="panel-empty-state">I'm fully booked for the next two weeks. Choose "I'm flexible" and send your request anyway.</p>`
      : isSnowfall
      ? ""
      : `
        <div class="chip-grid day-chips" role="radiogroup" aria-label="Preferred day">
          ${days
            .map((d) => {
              const active = bookingState.when.day === d.iso;
              return `
                <button
                  type="button"
                  role="radio"
                  class="choice-chip day-chip${active ? " is-active" : ""}"
                  aria-checked="${active ? "true" : "false"}"
                  data-pick-day="${d.iso}"
                >
                  <span class="day-chip-name">${escapeHTML(d.dayName)}</span>
                  <span class="day-chip-date">${escapeHTML(d.dateLabel)}</span>
                </button>`;
            })
            .join("")}
        </div>`;

  const snowHTML = hasWinter
    ? `
      <div class="snowfall-wrap">
        <button
          type="button"
          class="choice-chip snowfall-chip${isSnowfall ? " is-active" : ""}"
          aria-pressed="${isSnowfall ? "true" : "false"}"
          data-pick-snowfall
        >
          ${iconMarkup("snowflake")}
          <span>After the next light snowfall</span>
        </button>
      </div>`
    : "";

  const windowsHTML = isSnowfall
    ? ""
    : `
      <div class="window-section">
        <p class="panel-subheading">Time window</p>
        <div class="chip-grid window-chips" role="radiogroup" aria-label="Preferred time window">
          ${windows
            .map((w) => {
              const active = bookingState.when.window === w;
              return `
                <button
                  type="button"
                  role="radio"
                  class="choice-chip window-chip${active ? " is-active" : ""}"
                  aria-checked="${active ? "true" : "false"}"
                  data-pick-window="${escapeHTML(w)}"
                >${escapeHTML(w)}</button>`;
            })
            .join("")}
        </div>
      </div>`;

  return `
    <div class="panel-body">
      <h3 class="panel-step-heading">When works for you?</h3>
      <p class="panel-helper">This is your preferred time. A responsible adult will call to confirm.</p>
      ${snowHTML}
      ${dayPickerHTML}
      ${windowsHTML}
    </div>
    <div class="panel-footer">
      <button type="button" class="btn btn-primary panel-next-btn" data-next-step="you"${canContinue ? "" : " disabled"}>
        Continue
      </button>
    </div>`;
}

function renderYouStep() {
  const { name, phone, address, details, consent } = bookingState.you;
  const area =
    touchedFields.has("address") && address.trim().length >= 5
      ? checkServiceArea(address)
      : { checked: false, ok: true };
  const areaOkHTML =
    area.checked && area.ok && !fieldErrors.address
      ? `<p class="area-ok-msg">${iconMarkup("check")}<span>${MESSAGES.areaOk}</span></p>`
      : "";

  const errorBlock = (field) => {
    const msg = fieldErrors[field];
    if (!msg) return `<p class="field-error" id="panel-error-${field}" role="alert" hidden></p>`;
    return `<p class="field-error" id="panel-error-${field}" role="alert">${iconMarkup("alert")}<span>${escapeHTML(msg)}</span></p>`;
  };

  const canContinue = isYouValid();

  return `
    <div class="panel-body">
      <h3 class="panel-step-heading">Where can I help?</h3>
      <div class="field${fieldErrors.name ? " has-error" : ""}">
        <label for="panel-name">Your name</label>
        <input
          type="text"
          id="panel-name"
          name="name"
          value="${escapeHTML(name)}"
          placeholder="First and last name"
          autocomplete="name"
          minlength="2"
          maxlength="80"
          required
          aria-required="true"
          aria-describedby="panel-error-name"
          ${fieldErrors.name ? 'aria-invalid="true"' : ""}
        />
        ${errorBlock("name")}
      </div>

      <div class="field${fieldErrors.phone ? " has-error" : ""}">
        <label for="panel-phone">Phone number</label>
        <input
          type="tel"
          id="panel-phone"
          name="phone"
          value="${escapeHTML(phone)}"
          placeholder="So we can call you back"
          autocomplete="tel"
          required
          aria-required="true"
          aria-describedby="panel-error-phone"
          ${fieldErrors.phone ? 'aria-invalid="true"' : ""}
        />
        ${errorBlock("phone")}
      </div>

      <div class="field${fieldErrors.address ? " has-error" : ""}">
        <label for="panel-address">Service address</label>
        <input
          type="text"
          id="panel-address"
          name="address"
          value="${escapeHTML(address)}"
          placeholder="Street, city"
          autocomplete="street-address"
          minlength="5"
          maxlength="160"
          required
          aria-required="true"
          aria-describedby="panel-error-address"
          ${fieldErrors.address ? 'aria-invalid="true"' : ""}
        />
        ${areaOkHTML}
        ${errorBlock("address")}
      </div>

      <div class="field${fieldErrors.details ? " has-error" : ""}">
        <label for="panel-details">Details (optional)</label>
        <textarea
          id="panel-details"
          name="details"
          placeholder="Area size, access, timing…"
          maxlength="500"
          aria-describedby="panel-error-details"
        >${escapeHTML(details)}</textarea>
        ${errorBlock("details")}
      </div>

      <div class="field consent-field${fieldErrors.consent ? " has-error" : ""}">
        <input
          type="checkbox"
          id="panel-consent"
          name="consent"
          ${consent ? "checked" : ""}
          required
          aria-describedby="panel-error-consent"
        />
        <label for="panel-consent">
          I agree that my information will be used only to answer my request.
          (<a href="#privacy" data-close-for-privacy>See our privacy notice</a>)
        </label>
      </div>
      ${errorBlock("consent")}
    </div>
    <div class="panel-footer">
      <button type="button" class="btn btn-primary panel-next-btn" data-next-step="review"${canContinue ? "" : " disabled"}>
        Continue
      </button>
    </div>`;
}

function formatWhenSummary() {
  const { day, window: win } = bookingState.when;
  if (day === "snowfall") return "After the next light snowfall";
  if (day === "flexible" || (!day && win === FLEXIBLE_WINDOW)) return FLEXIBLE_WINDOW;
  const d = new Date(`${day}T00:00:00`);
  const dayStr = d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
  return win ? `${dayStr} · ${win}` : dayStr;
}

function renderReviewStep() {
  const services = getSelectedServices();
  const total = getEstimatedTotal();

  return `
    <div class="panel-body">
      <h3 class="panel-step-heading">Check your request</h3>
      <div class="review-card">
        <div class="review-section">
          <div class="review-section-head">
            <span>Services</span>
            <button type="button" class="review-edit-link" data-step-jump="services">Edit</button>
          </div>
          <ul class="review-services">
            ${services
              .map(
                (s) => `
              <li>
                <span>${escapeHTML(s.name)}</span>
                <strong>$${s.price}</strong>
              </li>`
              )
              .join("")}
          </ul>
          <div class="review-total">
            <span>Estimated total</span>
            <span class="price-badge">$${total}</span>
          </div>
        </div>

        <div class="review-section">
          <div class="review-section-head">
            <span>When</span>
            <button type="button" class="review-edit-link" data-step-jump="when">Edit</button>
          </div>
          <p class="review-value">${escapeHTML(formatWhenSummary())}</p>
        </div>

        <div class="review-section">
          <div class="review-section-head">
            <span>You</span>
            <button type="button" class="review-edit-link" data-step-jump="you">Edit</button>
          </div>
          <p class="review-value">${escapeHTML(bookingState.you.address)}</p>
          <p class="review-value">${escapeHTML(bookingState.you.phone)}</p>
        </div>
      </div>
    </div>
    <div class="panel-footer">
      <p class="panel-trust-line">No online payment · Pay after the job · Free to cancel</p>
      <button type="button" class="btn btn-primary panel-next-btn" id="panel-submit-btn"${isSending ? " disabled" : ""}>
        ${isSending ? `<span class="btn-spinner" aria-hidden="true"></span>Sending…` : "Send request"}
      </button>
    </div>`;
}

function renderResultStep() {
  if (bookingState.result === "success") {
    const callbackLine =
      typeof CALLBACK_HOURS === "number" && CALLBACK_HOURS > 0
        ? `A responsible adult will call you within ${CALLBACK_HOURS} hours.`
        : "A responsible adult will call you soon.";

    return `
      <div class="panel-body">
        <div class="result-panel result-success" role="status">
          ${iconMarkup("check")}
          <div>
            <h3>Request sent!</h3>
            <ol class="success-steps">
              <li>${escapeHTML(callbackLine)}</li>
              <li>You agree on the time together.</li>
              <li>The job gets done, and you pay after.</li>
            </ol>
          </div>
        </div>
      </div>
      <div class="panel-footer panel-footer-stack">
        <button type="button" class="btn btn-primary panel-next-btn" data-book-another>Book another service</button>
        <button type="button" class="btn btn-outline panel-next-btn" data-close-panel-final>Back to the page</button>
      </div>`;
  }

  return `
    <div class="panel-body">
      <div class="result-panel result-error" role="alert">
        ${iconMarkup("alert")}
        <div>
          <h3>Your request didn't go through.</h3>
          <p>Check your connection and try again. Your details are still here.</p>
        </div>
      </div>
    </div>
    <div class="panel-footer">
      <button type="button" class="btn btn-primary panel-next-btn" data-retry-submit>Try again</button>
    </div>`;
}

function renderPanel() {
  if (!panelEl) return;
  if (!bookingState.panelOpen) {
    panelEl.hidden = true;
    panelEl.innerHTML = "";
    document.body.classList.remove("panel-is-open");
    return;
  }

  document.body.classList.add("panel-is-open");
  panelEl.hidden = false;

  let stepContent = "";
  if (bookingState.step === "when") stepContent = renderWhenStep();
  else if (bookingState.step === "you") stepContent = renderYouStep();
  else if (bookingState.step === "review") stepContent = renderReviewStep();
  else stepContent = renderResultStep();

  const leaveConfirmHTML = showLeaveConfirm
    ? `
      <div class="leave-confirm" role="alertdialog" aria-labelledby="leave-confirm-text">
        <p id="leave-confirm-text">Leave your request? Your details will be cleared.</p>
        <div class="leave-confirm-actions">
          <button type="button" class="btn btn-small btn-outline" data-confirm-leave>Leave</button>
          <button type="button" class="btn btn-small btn-primary" data-cancel-leave>Stay</button>
        </div>
      </div>`
    : "";

  panelEl.innerHTML = `
    <div class="booking-drawer" role="document">
      <div class="panel-header">
        <div class="panel-header-top">
          <h2 id="panel-title">Your request</h2>
          <button type="button" class="dialog-close-btn" data-request-close aria-label="Close booking panel">
            ${iconMarkup("x")}
          </button>
        </div>
        ${bookingState.step !== "result" ? renderStepper() : ""}
      </div>
      ${leaveConfirmHTML}
      <div class="panel-scroll">${stepContent}</div>
    </div>`;
}

function syncHiddenNetlifyFields() {
  if (!netlifyForm) return;
  const services = getSelectedServices();
  const total = getEstimatedTotal();

  const setVal = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.value = val;
  };

  setVal("hidden-services", services.map((s) => s.id).join(","));
  setVal(
    "hidden-services-readable",
    services.map((s) => `${s.name} $${s.price}`).join(", ")
  );
  setVal("hidden-estimated-total", String(total));
  setVal("hidden-preferred-day", bookingState.when.day || "flexible");
  setVal(
    "hidden-time-window",
    bookingState.when.day === "snowfall" ? "" : bookingState.when.window || ""
  );
  setVal(
    "hidden-snowfall-request",
    bookingState.when.day === "snowfall" ? "yes" : "no"
  );

  // Sync visible fields into the single Netlify form for FormData serialization
  const setFormField = (name, val) => {
    const el = netlifyForm.elements.namedItem(name);
    if (!el) return;
    if (el.type === "checkbox") el.checked = Boolean(val);
    else el.value = val;
  };
  setFormField("name", bookingState.you.name);
  setFormField("phone", bookingState.you.phone);
  setFormField("address", bookingState.you.address);
  setFormField("details", bookingState.you.details);
  setFormField("consent", bookingState.you.consent);
  const serviceSelect = document.getElementById("field-service");
  if (serviceSelect && services[0]) {
    serviceSelect.value = services[0].id;
  }
}

async function submitToNetlify() {
  if (!netlifyForm || isSending) return;
  isSending = true;
  renderPanel();

  try {
    syncHiddenNetlifyFields();
    const body = new URLSearchParams(new FormData(netlifyForm)).toString();
    const response = await fetch(window.location.pathname, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });
    if (!response.ok) throw new Error("non-2xx response");
    bookingState.result = "success";
  } catch {
    bookingState.result = "error";
  } finally {
    isSending = false;
    bookingState.step = "result";
    renderPanel();
  }
}

function openPanel(fromHistory = false) {
  lastTriggerEl = document.activeElement;
  bookingState.panelOpen = true;
  bookingState.step = "when";
  bookingState.result = null;
  showLeaveConfirm = false;
  if (!fromHistory) {
    window.history.pushState({ bookingPanel: true, step: "when" }, "");
  }
  renderPanel();
  window.requestAnimationFrame(() => {
    const firstFocusable = panelEl?.querySelector(
      'button:not([disabled]), input, [tabindex="0"]'
    );
    if (firstFocusable) firstFocusable.focus();
  });
}

function closePanel(clearData = false) {
  bookingState.panelOpen = false;
  showLeaveConfirm = false;
  if (clearData) {
    resetAllBookingData();
    fieldErrors = {};
    touchedFields.clear();
  }
  renderPanel();
  const returnTarget =
    document.getElementById("basket-continue-btn") || lastTriggerEl;
  if (returnTarget && typeof returnTarget.focus === "function") {
    returnTarget.focus();
  }
  lastTriggerEl = null;
}

function requestClosePanel() {
  if (bookingState.step !== "result" && hasTypedDetails()) {
    showLeaveConfirm = true;
    renderPanel();
    const stayBtn = panelEl?.querySelector("[data-cancel-leave]");
    if (stayBtn) stayBtn.focus();
    return;
  }
  closePanel(bookingState.result === "success");
}

function goToStep(step, push = true) {
  if (step === "services") {
    closePanel(false);
    const servicesSection = document.getElementById("services");
    if (servicesSection) servicesSection.scrollIntoView({ behavior: "smooth" });
    return;
  }
  bookingState.step = step;
  showLeaveConfirm = false;
  if (push) {
    window.history.pushState({ bookingPanel: true, step }, "");
  }
  renderPanel();
  window.requestAnimationFrame(() => {
    const heading = panelEl?.querySelector(".panel-step-heading");
    if (heading) {
      heading.setAttribute("tabindex", "-1");
      heading.focus();
    }
  });
}

document.addEventListener("booking:open", () => {
  if (getSelectedServices().length === 0) return;
  openPanel(false);
});

window.addEventListener("popstate", (event) => {
  if (!bookingState.panelOpen) return;
  const state = event.state;
  if (state && state.bookingPanel && state.step) {
    bookingState.step = state.step;
    renderPanel();
  } else {
    closePanel(false);
  }
});

// Panel clicks
document.addEventListener("click", (event) => {
  if (!bookingState.panelOpen) return;

  if (event.target === panelEl || event.target.closest("[data-request-close]")) {
    requestClosePanel();
    return;
  }

  if (event.target.closest("[data-confirm-leave]")) {
    closePanel(true);
    return;
  }

  if (event.target.closest("[data-cancel-leave]")) {
    showLeaveConfirm = false;
    renderPanel();
    return;
  }

  const jumpBtn = event.target.closest("[data-step-jump]");
  if (jumpBtn) {
    goToStep(jumpBtn.dataset.stepJump, true);
    return;
  }

  const dayBtn = event.target.closest("[data-pick-day]");
  if (dayBtn) {
    bookingState.when.day = dayBtn.dataset.pickDay;
    const validWindows = getWindowsForDay(bookingState.when.day);
    if (!validWindows.includes(bookingState.when.window)) {
      bookingState.when.window = null;
    }
    renderPanel();
    return;
  }

  if (event.target.closest("[data-pick-snowfall]")) {
    if (bookingState.when.day === "snowfall") {
      bookingState.when.day = null;
    } else {
      bookingState.when.day = "snowfall";
      bookingState.when.window = null;
    }
    renderPanel();
    return;
  }

  const winBtn = event.target.closest("[data-pick-window]");
  if (winBtn) {
    bookingState.when.window = winBtn.dataset.pickWindow;
    if (bookingState.when.window === FLEXIBLE_WINDOW && !bookingState.when.day) {
      bookingState.when.day = "flexible";
    }
    renderPanel();
    return;
  }

  const nextBtn = event.target.closest("[data-next-step]");
  if (nextBtn) {
    const target = nextBtn.dataset.nextStep;
    if (target === "review") {
      ["name", "phone", "address", "details", "consent"].forEach((f) => {
        touchedFields.add(f);
        fieldErrors[f] = validateField(f);
      });
      if (!isYouValid()) {
        renderPanel();
        return;
      }
    }
    goToStep(target, true);
    return;
  }

  if (event.target.closest("#panel-submit-btn") || event.target.closest("[data-retry-submit]")) {
    submitToNetlify();
    return;
  }

  if (event.target.closest("[data-book-another]")) {
    closePanel(true);
    const servicesSection = document.getElementById("services");
    if (servicesSection) servicesSection.scrollIntoView({ behavior: "smooth" });
    return;
  }

  if (event.target.closest("[data-close-panel-final]")) {
    closePanel(true);
    return;
  }

  if (event.target.closest("[data-close-for-privacy]")) {
    closePanel(false);
  }
});

// Step 3 inputs: update state on input, validate on blur (not while typing)
document.addEventListener("input", (event) => {
  if (!bookingState.panelOpen || bookingState.step !== "you") return;
  const target = event.target;
  if (!panelEl.contains(target)) return;
  if (target.name === "name") bookingState.you.name = target.value;
  else if (target.name === "phone") bookingState.you.phone = target.value;
  else if (target.name === "address") bookingState.you.address = target.value;
  else if (target.name === "details") bookingState.you.details = target.value;
  else if (target.name === "consent") {
    bookingState.you.consent = target.checked;
    touchedFields.add("consent");
    fieldErrors.consent = validateField("consent");
    renderPanel();
    return;
  }

  // Update Continue button disabled state without re-rendering input focus away
  const nextBtn = panelEl.querySelector('[data-next-step="review"]');
  if (nextBtn) nextBtn.disabled = !isYouValid();
});

document.addEventListener(
  "blur",
  (event) => {
    if (!bookingState.panelOpen || bookingState.step !== "you") return;
    const target = event.target;
    if (!panelEl || !panelEl.contains(target) || !target.name) return;
    if (!["name", "phone", "address", "details", "consent"].includes(target.name)) {
      return;
    }
    touchedFields.add(target.name);
    fieldErrors[target.name] = validateField(target.name);
    const activeId = document.activeElement?.id;
    renderPanel();
    if (activeId) {
      const nextFocus = document.getElementById(activeId);
      if (nextFocus) nextFocus.focus();
    }
  },
  true
);

// Keyboard: Escape, focus trap, and arrow keys on day/window radio groups
document.addEventListener("keydown", (event) => {
  if (!bookingState.panelOpen) return;

  if (event.key === "Escape") {
    event.preventDefault();
    if (showLeaveConfirm) {
      showLeaveConfirm = false;
      renderPanel();
    } else {
      requestClosePanel();
    }
    return;
  }

  if (event.key === "Tab") {
    const focusable = Array.from(
      panelEl.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), a[href], [tabindex="0"]'
      )
    );
    if (focusable.length > 0) {
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    return;
  }

  const dayChip = event.target.closest("[data-pick-day]");
  if (
    dayChip &&
    ["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"].includes(event.key)
  ) {
    event.preventDefault();
    const chips = Array.from(panelEl.querySelectorAll("[data-pick-day]"));
    const idx = chips.indexOf(dayChip);
    const delta = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
    const next = chips[(idx + delta + chips.length) % chips.length];
    if (next) {
      bookingState.when.day = next.dataset.pickDay;
      renderPanel();
      const updated = panelEl.querySelector(
        `[data-pick-day="${next.dataset.pickDay}"]`
      );
      if (updated) updated.focus();
    }
  }
});
