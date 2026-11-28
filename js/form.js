import { findService } from "./catalog.js";
import { iconMarkup } from "./icons.js";

const MESSAGES = {
  required: "Ce champ est obligatoire.",
  phone: "Veuillez entrer un numéro de téléphone valide.",
  pastDate: "Veuillez choisir une date à partir d'aujourd'hui.",
  consent: "Veuillez accepter pour envoyer votre demande.",
};

const form = document.getElementById("booking-form");
const formCard = document.getElementById("form-card");
const submitButton = document.getElementById("submit-button");
const serviceSelect = document.getElementById("field-service");
const serviceNameField = document.getElementById("field-service-name");
const servicePriceField = document.getElementById("field-service-price");
const livePrice = document.getElementById("live-price");
const livePriceValue = document.getElementById("live-price-value");
const dateField = document.getElementById("field-date");

if (dateField) {
  const today = new Date();
  dateField.min = toDateInputValue(today);
}

function toDateInputValue(date) {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function isPastDate(value) {
  if (!value) return false;
  const chosen = new Date(`${value}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return chosen < today;
}

function cleanedPhoneDigitCount(value) {
  const digits = value.replace(/[^0-9]/g, "");
  return digits.length;
}

function isValidPhoneFormat(value) {
  return /^[0-9+()\- ]+$/.test(value.trim());
}

function updateLivePrice() {
  if (!serviceSelect) return;
  const service = findService(serviceSelect.value);
  if (!service) {
    serviceNameField.value = "";
    servicePriceField.value = "";
    livePrice.hidden = true;
    return;
  }
  serviceNameField.value = service.name;
  servicePriceField.value = String(service.price);
  livePriceValue.textContent = `${service.price} $`;
  livePrice.hidden = false;
}

if (serviceSelect) {
  serviceSelect.addEventListener("change", updateLivePrice);
  updateLivePrice();
}

function showError(fieldName, message) {
  const errorEl = document.getElementById(`error-${fieldName}`);
  const input = form.elements.namedItem(fieldName);
  if (errorEl) {
    errorEl.textContent = message;
    errorEl.hidden = false;
  }
  const fieldWrapper = input && input.closest(".field");
  if (fieldWrapper) fieldWrapper.classList.add("has-error");
}

function clearError(fieldName) {
  const errorEl = document.getElementById(`error-${fieldName}`);
  const input = form.elements.namedItem(fieldName);
  if (errorEl) {
    errorEl.textContent = "";
    errorEl.hidden = true;
  }
  const fieldWrapper = input && input.closest(".field");
  if (fieldWrapper) fieldWrapper.classList.remove("has-error");
}

function clearAllErrors() {
  ["name", "phone", "address", "service", "date", "consent"].forEach(clearError);
}

function validate() {
  const data = new FormData(form);
  const errors = {};

  const name = String(data.get("name") || "").trim();
  if (name.length < 2 || name.length > 80) errors.name = MESSAGES.required;

  const phone = String(data.get("phone") || "").trim();
  if (!phone) {
    errors.phone = MESSAGES.required;
  } else if (!isValidPhoneFormat(phone) || cleanedPhoneDigitCount(phone) < 10) {
    errors.phone = MESSAGES.phone;
  }

  const address = String(data.get("address") || "").trim();
  if (address.length < 5 || address.length > 160) errors.address = MESSAGES.required;

  const service = String(data.get("service") || "");
  if (!service || !findService(service)) errors.service = MESSAGES.required;

  const date = String(data.get("date") || "");
  if (date && isPastDate(date)) errors.date = MESSAGES.pastDate;

  if (!data.get("consent")) errors.consent = MESSAGES.consent;

  return errors;
}

function renderResultPanel(kind) {
  const isSuccess = kind === "success";
  const role = isSuccess ? "status" : "alert";
  const icon = iconMarkup(isSuccess ? "check" : "alert");
  const title = isSuccess
    ? "Merci, votre demande est envoyée !"
    : "Oups, la demande n'a pas pu être envoyée.";
  const text = isSuccess
    ? "Un adulte responsable vous recontactera bientôt pour confirmer le service, la date et l'heure."
    : "Vérifiez votre connexion et réessayez. Si le problème continue, réessayez un peu plus tard.";
  const buttonLabel = isSuccess ? "Faire une autre demande" : "Réessayer";
  const buttonId = isSuccess ? "result-reset" : "result-retry";

  const panel = document.createElement("div");
  panel.className = `result-panel ${isSuccess ? "result-success" : "result-error"}`;
  panel.setAttribute("role", role);
  panel.innerHTML = `
    ${icon}
    <div>
      <h3>${title}</h3>
      <p>${text}</p>
      <button type="button" class="btn btn-primary" id="${buttonId}">${buttonLabel}</button>
    </div>`;
  return panel;
}

let currentPanel = null;

function showPanel(kind) {
  if (currentPanel) currentPanel.remove();
  form.hidden = true;
  currentPanel = renderResultPanel(kind);
  formCard.appendChild(currentPanel);

  if (kind === "success") {
    document.getElementById("result-reset").addEventListener("click", () => {
      currentPanel.remove();
      currentPanel = null;
      form.reset();
      clearAllErrors();
      updateLivePrice();
      form.hidden = false;
      form.elements.namedItem("name").focus();
    });
  } else {
    document.getElementById("result-retry").addEventListener("click", () => {
      currentPanel.remove();
      currentPanel = null;
      form.hidden = false;
      submitForm();
    });
  }
}

async function submitForm() {
  submitButton.disabled = true;
  const originalLabel = submitButton.textContent;
  submitButton.textContent = "Envoi en cours…";

  try {
    const body = new URLSearchParams(new FormData(form)).toString();
    const response = await fetch(window.location.pathname, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });
    if (!response.ok) throw new Error("non-2xx response");
    showPanel("success");
  } catch {
    showPanel("error");
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = originalLabel;
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  clearAllErrors();
  const errors = validate();
  const fieldOrder = ["name", "phone", "address", "service", "date", "consent"];
  const firstInvalid = fieldOrder.find((name) => errors[name]);

  if (firstInvalid) {
    fieldOrder.forEach((name) => {
      if (errors[name]) showError(name, errors[name]);
    });
    const el = form.elements.namedItem(firstInvalid);
    if (el) el.focus();
    return;
  }

  submitForm();
});
