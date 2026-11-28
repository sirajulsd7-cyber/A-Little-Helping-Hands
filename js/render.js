import {
  CATEGORIES,
  SERVICES,
  activeServicesByCategory,
  lowestActivePrice,
} from "./catalog.js";
import { iconMarkup } from "./icons.js";

const servicesList = document.getElementById("services-list");
const heroIconRow = document.getElementById("hero-icon-row");
const heroCtaPrice = document.getElementById("hero-lowest-price");
const footerYearLine = document.getElementById("footer-year-line");

function serviceCardHTML(service) {
  const note = service.note
    ? `<p class="note">${iconMarkup("info")}${escapeHTML(service.note)}</p>`
    : "";
  return `
    <article class="service-card" data-service-id="${service.id}">
      <div class="service-card-top">
        <h3>${escapeHTML(service.name)}</h3>
        <span class="price-badge">$${service.price}</span>
      </div>
      <p class="description">${escapeHTML(service.description)}</p>
      ${note}
      <button type="button" class="service-card-action" data-choose-service="${service.id}">
        Choose this service
      </button>
    </article>`;
}

function categoryBlockHTML(category) {
  const services = activeServicesByCategory(category.id);
  return `
    <div class="service-category" id="cat-${category.id}" data-category="${category.id}">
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

if (heroCtaPrice) {
  const minPrice = lowestActivePrice();
  if (minPrice > 0) {
    heroCtaPrice.textContent = ` — from $${minPrice}`;
  }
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

// Photo-ready season tiles: if a real photo is dropped into assets/seasons/,
// reveal it and hide the fallback line illustration without code changes.
document.querySelectorAll(".season-visual[data-photo]").forEach((tile) => {
  const src = tile.getAttribute("data-photo");
  if (!src) return;
  const img = new Image();
  img.className = "season-photo";
  img.alt = "";
  img.loading = "lazy";
  img.addEventListener("load", () => {
    tile.classList.add("has-photo");
    tile.prepend(img);
  });
  img.src = src;
});

export { SERVICES };
