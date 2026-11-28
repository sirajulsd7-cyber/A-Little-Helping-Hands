// "Choisir ce service" wiring + anchor-aware focus (Tech Spec §3).
// Plain anchor links already get smooth scrolling from CSS
// (html { scroll-behavior: smooth }, disabled under prefers-reduced-motion).

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function scrollToForm() {
  const target = document.getElementById("reserver");
  if (!target) return;
  target.scrollIntoView({
    behavior: prefersReducedMotion() ? "auto" : "smooth",
    block: "start",
  });
}

function focusFirstEmptyOrName(form) {
  const order = ["name", "phone", "address"];
  for (const fieldName of order) {
    const el = form.elements.namedItem(fieldName);
    if (el && !el.value) {
      el.focus();
      return;
    }
  }
  const nameField = form.elements.namedItem("name");
  if (nameField) nameField.focus();
}

function updateSelectedCardHighlight(serviceId) {
  document.querySelectorAll(".service-card").forEach((card) => {
    card.classList.toggle("is-selected", card.dataset.serviceId === serviceId);
  });
}

document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-choose-service]");
  if (!button) return;

  const id = button.getAttribute("data-choose-service");
  const select = document.getElementById("field-service");
  if (!select) return;

  select.value = id;
  select.dispatchEvent(new Event("change", { bubbles: true }));
  updateSelectedCardHighlight(id);
  scrollToForm();

  const form = document.getElementById("booking-form");
  if (form) {
    window.requestAnimationFrame(() => focusFirstEmptyOrName(form));
  }
});

const serviceSelect = document.getElementById("field-service");
if (serviceSelect) {
  serviceSelect.addEventListener("change", () =>
    updateSelectedCardHighlight(serviceSelect.value)
  );
}
