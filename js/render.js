import { CATEGORIES, SERVICES, activeServicesByCategory } from "./catalog.js";
import { iconMarkup } from "./icons.js";

const servicesList = document.getElementById("services-list");
const heroIconRow = document.getElementById("hero-icon-row");
const footerYearLine = document.getElementById("footer-year-line");

function serviceCardHTML(service) {
  const note = service.note
    ? `<p class="note">${iconMarkup("alert")}${escapeHTML(service.note)}</p>`
    : "";
  return `
    <article class="service-card" data-service-id="${service.id}">
      <div class="service-card-top">
        <h3>${escapeHTML(service.name)}</h3>
        <span class="price-badge">${service.price} $</span>
      </div>
      <p class="description">${escapeHTML(service.description)}</p>
      ${note}
      <button type="button" class="service-card-action" data-choose-service="${service.id}">
        Choisir ce service
      </button>
    </article>`;
}

function categoryBlockHTML(category) {
  const services = activeServicesByCategory(category.id);
  return `
    <div class="service-category" data-category="${category.id}">
      <div class="service-category-head">
        <div class="icon-badge">${iconMarkup(category.icon)}</div>
        <div>
          <h3>${escapeHTML(category.label)}</h3>
          <p>${escapeHTML(category.subtitle)}</p>
        </div>
      </div>
      <div class="service-grid">
        ${services.map(serviceCardHTML).join("")}
      </div>
    </div>`;
}

function escapeHTML(value) {
  const div = document.createElement("div");
  div.textContent = value;
  return div.innerHTML;
}

if (servicesList) {
  servicesList.innerHTML = CATEGORIES.map(categoryBlockHTML).join("");
}

if (heroIconRow) {
  heroIconRow.innerHTML = CATEGORIES.map(
    (category) => `
      <span class="icon-row-item">
        ${iconMarkup(category.icon)}
        <span>${escapeHTML(category.label)}</span>
      </span>`
  ).join("");
}

if (footerYearLine) {
  const year = new Date().getFullYear();
  footerYearLine.textContent = `© ${year} Un Petit Coup de Main`;
}

// Expose the catalog lookup other modules (form.js) need, without a second
// source of truth: they import directly from catalog.js instead.
export { SERVICES };
