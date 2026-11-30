import {
  CATEGORIES,
  SERVICES,
  activeServices,
  activeServicesByCategory,
  findService,
  lowestActivePrice,
} from "./catalog.js";
import { SAVINGS_GOAL, COMBOS } from "./site-config.js";
import { categoryIllustration, iconMarkup } from "./icons.js";
import {
  addManyServices,
  bookingState,
  dismissSuggestion,
  formatBackInSeason,
  getEstimatedTotal,
  getSelectedServices,
  getSuggestion,
  isServiceInSeason,
  removeService,
  setFilter,
  subscribe,
  toggleService,
} from "./booking-store.js";

const servicesList = document.getElementById("services-list");
const filtersEl = document.getElementById("services-filters");
const suggestionEl = document.getElementById("service-suggestion");
const combosEl = document.getElementById("combos-row");
const savingsGoalEl = document.getElementById("savings-goal");
const aboutSavingsGoalEl = document.getElementById("about-savings-goal");
const basketBarEl = document.getElementById("basket-bar");
const detailsDialogEl = document.getElementById("details-dialog");
const srAnnouncer = document.getElementById("sr-announcer");
const heroIconRow = document.getElementById("hero-icon-row");
const heroCtaPrice = document.getElementById("hero-lowest-price");
const footerYearLine = document.getElementById("footer-year-line");

const FILTERS = [
  { id: "in-season", label: "In season now" },
  { id: "jardin", label: "Yard" },
  { id: "hiver", label: "Winter" },
  { id: "maison", label: "Home" },
  { id: "all", label: "All" },
];

let basketExpanded = false;
let activeDetailsId = null;
let lastDetailsTrigger = null;

function escapeHTML(value) {
  const div = document.createElement("div");
  div.textContent = String(value ?? "");
  return div.innerHTML;
}

function announce(text) {
  if (!srAnnouncer) return;
  srAnnouncer.textContent = "";
  window.requestAnimationFrame(() => {
    srAnnouncer.textContent = text;
  });
}

function getStatusBadges(service, inSeason) {
  const badges = [];
  if (inSeason) badges.push("In season now");
  if (
    service.customerProvides &&
    service.customerProvides.toLowerCase().includes("mower")
  ) {
    badges.push("Your mower");
  }
  if (service.category === "hiver") {
    badges.push("Light snow only");
  }
  return badges.slice(0, 2);
}

function serviceMediaHTML(service, large = false) {
  if (service.image) {
    const cls = large ? "details-img" : "service-card-img";
    return `<img class="${cls}" src="assets/services/${escapeHTML(service.image)}" alt="" loading="lazy" />`;
  }
  return `<div class="${large ? "details-illus-wrap" : "service-card-illus"}">${categoryIllustration(service.category)}</div>`;
}

function serviceCardHTML(service) {
  const selected = bookingState.selectedIds.includes(service.id);
  const inSeason = isServiceInSeason(service);
  const badges = getStatusBadges(service, inSeason);
  const durationHTML = service.duration
    ? `<span class="service-duration">${iconMarkup("clock")}${escapeHTML(service.duration)}</span>`
    : "";
  const badgesHTML = badges.length
    ? `<div class="service-badges">${badges
        .map((b) => `<span class="status-badge">${escapeHTML(b)}</span>`)
        .join("")}</div>`
    : "";
  const outOfSeasonHTML = !inSeason
    ? `<p class="out-of-season-note">${escapeHTML(formatBackInSeason(service))}</p>`
    : "";

  return `
    <article class="service-card${selected ? " is-selected" : ""}${!inSeason ? " is-out-of-season" : ""}" data-service-id="${service.id}">
      ${selected ? `<span class="selected-corner-mark" aria-hidden="true">${iconMarkup("check")}</span>` : ""}
      ${serviceMediaHTML(service, false)}
      <div class="service-card-top">
        <h3>${escapeHTML(service.name)}</h3>
        <span class="price-badge">$${service.price}</span>
      </div>
      ${durationHTML}
      ${badgesHTML}
      <p class="description">${escapeHTML(service.description)}</p>
      ${outOfSeasonHTML}
      <div class="service-card-footer">
        <button type="button" class="service-details-link" data-details-service="${service.id}">
          Details
        </button>
        <button
          type="button"
          class="btn btn-small ${selected ? "btn-primary" : "btn-outline"} service-select-btn"
          data-toggle-service="${service.id}"
          aria-pressed="${selected ? "true" : "false"}"
        >
          ${selected ? "Added ✓" : "Add"}
        </button>
      </div>
    </article>`;
}

function renderSavingsGoal() {
  const goalEls = [savingsGoalEl, aboutSavingsGoalEl].filter(Boolean);
  if (goalEls.length === 0) return;

  if (!SAVINGS_GOAL) {
    goalEls.forEach((el) => {
      el.hidden = true;
      el.innerHTML = "";
    });
    return;
  }
  const { label, current, target } = SAVINGS_GOAL;
  const pct = target > 0 ? Math.min(100, Math.round((current / target) * 100)) : 0;
  const markup = `
    <div class="savings-goal-head">
      <span class="savings-goal-label">I'm saving for ${escapeHTML(label)}</span>
      <span class="savings-goal-amount">$${current} of $${target}</span>
    </div>
    <div class="savings-goal-track" aria-hidden="true">
      <div class="savings-goal-fill" style="width: ${pct}%"></div>
    </div>`;

  goalEls.forEach((el) => {
    el.hidden = false;
    el.innerHTML = markup;
  });
}

function renderCombos() {
  if (!combosEl) return;
  if (!Array.isArray(COMBOS) || COMBOS.length === 0) {
    combosEl.hidden = true;
    combosEl.innerHTML = "";
    return;
  }
  combosEl.hidden = false;
  combosEl.innerHTML = COMBOS.map((combo) => {
    const items = (combo.serviceIds || []).map(findService).filter(Boolean);
    const rawSum = items.reduce((acc, s) => acc + s.price, 0);
    const discount = Number(combo.discount) || 0;
    const total = Math.max(0, rawSum - discount);
    const discountHTML =
      discount > 0
        ? `<span class="combo-discount">Save $${discount}</span>`
        : "";
    return `
      <div class="combo-card">
        <div class="combo-card-info">
          <h3>${escapeHTML(combo.name)}</h3>
          <p class="combo-items">${items.map((s) => escapeHTML(s.name)).join(" · ")}</p>
        </div>
        <div class="combo-card-action">
          <span class="combo-price">Total $${total}</span>
          ${discountHTML}
          <button type="button" class="btn btn-small btn-outline" data-add-combo="${escapeHTML(combo.id)}">Add</button>
        </div>
      </div>`;
  }).join("");
}

function renderFilters() {
  if (!filtersEl) return;
  filtersEl.innerHTML = FILTERS.map((f) => {
    const active = bookingState.activeFilter === f.id;
    return `
      <button
        type="button"
        role="radio"
        class="filter-chip${active ? " is-active" : ""}"
        aria-checked="${active ? "true" : "false"}"
        tabindex="${active ? "0" : "-1"}"
        data-filter="${f.id}"
      >${escapeHTML(f.label)}</button>`;
  }).join("");
}

function renderSuggestion() {
  if (!suggestionEl) return;
  const suggestion = getSuggestion();
  if (!suggestion) {
    suggestionEl.hidden = true;
    suggestionEl.innerHTML = "";
    return;
  }
  suggestionEl.hidden = false;
  suggestionEl.innerHTML = `
    <span class="suggestion-text">
      Often added: <strong>${escapeHTML(suggestion.name)}</strong> · $${suggestion.price}
    </span>
    <div class="suggestion-actions">
      <button type="button" class="btn btn-small btn-primary" data-accept-suggestion="${suggestion.id}">+ Add</button>
      <button type="button" class="suggestion-close" data-dismiss-suggestion aria-label="Dismiss suggestion">
        ${iconMarkup("x")}
      </button>
    </div>`;
}

function renderServices() {
  if (!servicesList) return;
  const filter = bookingState.activeFilter;

  if (filter === "jardin" || filter === "hiver" || filter === "maison") {
    const cat = CATEGORIES.find((c) => c.id === filter);
    const services = activeServicesByCategory(filter);
    servicesList.innerHTML = `
      <div class="service-category" id="cat-${cat.id}" data-category="${cat.id}">
        <div class="service-category-head">
          <div class="icon-badge">${iconMarkup(cat.icon)}</div>
          <div>
            <h3>${escapeHTML(cat.label)}</h3>
            <p>${escapeHTML(cat.subtitle)}</p>
          </div>
        </div>
        <div class="service-grid">
          ${services.map(serviceCardHTML).join("")}
        </div>
      </div>`;
    return;
  }

  if (filter === "in-season") {
    const inSeasonBlocks = CATEGORIES.map((cat) => {
      const services = activeServicesByCategory(cat.id).filter((s) =>
        isServiceInSeason(s)
      );
      if (services.length === 0) return "";
      return `
        <div class="service-category" id="cat-${cat.id}" data-category="${cat.id}">
          <div class="service-category-head">
            <div class="icon-badge">${iconMarkup(cat.icon)}</div>
            <div>
              <h3>${escapeHTML(cat.label)}</h3>
              <p>${escapeHTML(cat.subtitle)}</p>
            </div>
          </div>
          <div class="service-grid">
            ${services.map(serviceCardHTML).join("")}
          </div>
        </div>`;
    })
      .filter(Boolean)
      .join("");

    if (inSeasonBlocks) {
      servicesList.innerHTML = inSeasonBlocks;
      return;
    }
  }

  // "all" (or fallback)
  servicesList.innerHTML = CATEGORIES.map((cat) => {
    const services = activeServicesByCategory(cat.id);
    return `
      <div class="service-category" id="cat-${cat.id}" data-category="${cat.id}">
        <div class="service-category-head">
          <div class="icon-badge">${iconMarkup(cat.icon)}</div>
          <div>
            <h3>${escapeHTML(cat.label)}</h3>
            <p>${escapeHTML(cat.subtitle)}</p>
          </div>
        </div>
        <div class="service-grid">
          ${services.map(serviceCardHTML).join("")}
        </div>
      </div>`;
  }).join("");
}

function renderBasketBar() {
  if (!basketBarEl) return;
  const selected = getSelectedServices();
  if (selected.length === 0) {
    basketExpanded = false;
    basketBarEl.hidden = true;
    basketBarEl.innerHTML = "";
    document.body.classList.remove("has-basket-bar");
    return;
  }

  document.body.classList.add("has-basket-bar");
  const count = selected.length;
  const total = getEstimatedTotal();
  const countLabel = count === 1 ? "1 service" : `${count} services`;

  const listHTML = basketExpanded
    ? `
      <div class="basket-drawer" id="basket-drawer">
        <ul class="basket-items">
          ${selected
            .map(
              (s) => `
            <li>
              <span>${escapeHTML(s.name)} · $${s.price}</span>
              <button type="button" class="basket-remove-btn" data-remove-basket="${s.id}" aria-label="Remove ${escapeHTML(s.name)}">
                ${iconMarkup("x")}
              </button>
            </li>`
            )
            .join("")}
        </ul>
      </div>`
    : "";

  basketBarEl.hidden = false;
  basketBarEl.innerHTML = `
    ${listHTML}
    <div class="basket-pill">
      <button
        type="button"
        class="basket-summary-btn"
        data-toggle-basket-list
        aria-expanded="${basketExpanded ? "true" : "false"}"
        aria-controls="basket-drawer"
      >
        <span>${countLabel}</span>
        <span aria-hidden="true">·</span>
        <strong>$${total}</strong>
        ${iconMarkup(basketExpanded ? "chevronDown" : "chevronUp")}
      </button>
      <button type="button" class="btn btn-primary btn-small basket-continue-btn" id="basket-continue-btn">
        Continue
      </button>
    </div>`;
}

function renderDetailsDialog() {
  if (!detailsDialogEl) return;
  if (!activeDetailsId) {
    detailsDialogEl.hidden = true;
    detailsDialogEl.innerHTML = "";
    return;
  }
  const service = findService(activeDetailsId);
  if (!service) {
    activeDetailsId = null;
    detailsDialogEl.hidden = true;
    return;
  }

  const selected = bookingState.selectedIds.includes(service.id);
  const includes = Array.isArray(service.includes) ? service.includes.slice(0, 3) : [];
  const notIncluded = Array.isArray(service.notIncluded)
    ? service.notIncluded.slice(0, 3)
    : [];

  const blocks = [];
  if (includes.length > 0) {
    blocks.push(`
      <div class="details-block">
        <h4>What's included</h4>
        <ul>${includes.map((i) => `<li>${escapeHTML(i)}</li>`).join("")}</ul>
      </div>`);
  }
  if (notIncluded.length > 0) {
    blocks.push(`
      <div class="details-block">
        <h4>Not included</h4>
        <ul>${notIncluded.map((i) => `<li>${escapeHTML(i)}</li>`).join("")}</ul>
      </div>`);
  }
  if (service.sizeNote) {
    blocks.push(`
      <div class="details-block">
        <h4>Price is for</h4>
        <p>${escapeHTML(service.sizeNote)}</p>
      </div>`);
  }
  if (service.customerProvides) {
    blocks.push(`
      <div class="details-block">
        <h4>What I need from you</h4>
        <p>${escapeHTML(service.customerProvides)}</p>
      </div>`);
  }

  detailsDialogEl.hidden = false;
  detailsDialogEl.innerHTML = `
    <div class="details-sheet" role="document">
      <button type="button" class="dialog-close-btn" data-close-details aria-label="Close details">
        ${iconMarkup("x")}
      </button>
      ${serviceMediaHTML(service, true)}
      <div class="details-head">
        <div>
          <h3 id="details-title">${escapeHTML(service.name)}</h3>
          ${service.duration ? `<p class="service-duration">${iconMarkup("clock")}${escapeHTML(service.duration)}</p>` : ""}
        </div>
        <span class="price-badge">$${service.price}</span>
      </div>
      <p class="details-desc">${escapeHTML(service.description)}</p>
      ${blocks.join("")}
      <div class="details-actions">
        <button
          type="button"
          class="btn ${selected ? "btn-outline" : "btn-primary"} details-toggle-btn"
          data-details-toggle="${service.id}"
        >
          ${selected ? "Remove" : "Add to my request"}
        </button>
      </div>
    </div>`;
}

function openDetails(id, triggerEl) {
  activeDetailsId = id;
  lastDetailsTrigger = triggerEl || null;
  renderDetailsDialog();
  window.requestAnimationFrame(() => {
    const closeBtn = detailsDialogEl?.querySelector("[data-close-details]");
    if (closeBtn) closeBtn.focus();
  });
}

function closeDetails() {
  if (!activeDetailsId) return;
  activeDetailsId = null;
  renderDetailsDialog();
  if (lastDetailsTrigger && typeof lastDetailsTrigger.focus === "function") {
    lastDetailsTrigger.focus();
  }
  lastDetailsTrigger = null;
}

function renderAll() {
  renderSavingsGoal();
  renderCombos();
  renderFilters();
  renderSuggestion();
  renderServices();
  renderBasketBar();
  if (activeDetailsId) renderDetailsDialog();
}

// Event delegation for services, filters, combos, suggestion, basket bar, details
document.addEventListener("click", (event) => {
  const filterBtn = event.target.closest("[data-filter]");
  if (filterBtn) {
    setFilter(filterBtn.dataset.filter);
    return;
  }

  const toggleBtn = event.target.closest("[data-toggle-service]");
  if (toggleBtn) {
    const id = toggleBtn.dataset.toggleService;
    const service = findService(id);
    const added = toggleService(id);
    if (service) {
      announce(
        added
          ? `${service.name} added to your request.`
          : `${service.name} removed from your request.`
      );
    }
    return;
  }

  const detailsBtn = event.target.closest("[data-details-service]");
  if (detailsBtn) {
    openDetails(detailsBtn.dataset.detailsService, detailsBtn);
    return;
  }

  const closeDetailsBtn = event.target.closest("[data-close-details]");
  if (closeDetailsBtn || event.target === detailsDialogEl) {
    closeDetails();
    return;
  }

  const detailsToggleBtn = event.target.closest("[data-details-toggle]");
  if (detailsToggleBtn) {
    const id = detailsToggleBtn.dataset.detailsToggle;
    const service = findService(id);
    const added = toggleService(id);
    if (service) {
      announce(
        added
          ? `${service.name} added to your request.`
          : `${service.name} removed from your request.`
      );
    }
    closeDetails();
    return;
  }

  const acceptSuggestionBtn = event.target.closest("[data-accept-suggestion]");
  if (acceptSuggestionBtn) {
    const id = acceptSuggestionBtn.dataset.acceptSuggestion;
    const service = findService(id);
    if (service && !bookingState.selectedIds.includes(id)) {
      toggleService(id);
      announce(`${service.name} added to your request.`);
    }
    dismissSuggestion();
    return;
  }

  if (event.target.closest("[data-dismiss-suggestion]")) {
    dismissSuggestion();
    return;
  }

  const comboBtn = event.target.closest("[data-add-combo]");
  if (comboBtn) {
    const combo = COMBOS.find((c) => c.id === comboBtn.dataset.addCombo);
    if (combo) {
      addManyServices(combo.serviceIds || []);
      announce(`${combo.name} added to your request.`);
    }
    return;
  }

  if (event.target.closest("[data-toggle-basket-list]")) {
    basketExpanded = !basketExpanded;
    renderBasketBar();
    return;
  }

  const removeBasketBtn = event.target.closest("[data-remove-basket]");
  if (removeBasketBtn) {
    const id = removeBasketBtn.dataset.removeBasket;
    const service = findService(id);
    removeService(id);
    if (service) announce(`${service.name} removed from your request.`);
    return;
  }

  if (event.target.closest("#basket-continue-btn")) {
    document.dispatchEvent(new CustomEvent("booking:open"));
  }
});

// Keyboard support: arrow keys on filter radio group, Escape & focus trap on details dialog
document.addEventListener("keydown", (event) => {
  if (activeDetailsId) {
    if (event.key === "Escape") {
      event.preventDefault();
      closeDetails();
      return;
    }
    if (event.key === "Tab" && detailsDialogEl) {
      const focusable = Array.from(
        detailsDialogEl.querySelectorAll(
          'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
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
    }
  }

  const chip = event.target.closest("[data-filter]");
  if (chip && (event.key === "ArrowRight" || event.key === "ArrowDown" || event.key === "ArrowLeft" || event.key === "ArrowUp")) {
    event.preventDefault();
    const chips = Array.from(filtersEl.querySelectorAll("[data-filter]"));
    const idx = chips.indexOf(chip);
    const delta = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
    const next = chips[(idx + delta + chips.length) % chips.length];
    if (next) {
      setFilter(next.dataset.filter);
      const updated = filtersEl.querySelector(`[data-filter="${next.dataset.filter}"]`);
      if (updated) updated.focus();
    }
  }
});

subscribe(renderAll);

// Initial page hydration
if (heroCtaPrice) {
  const minPrice = lowestActivePrice();
  if (minPrice > 0) {
    heroCtaPrice.textContent = ` — from $${minPrice}`;
  }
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
  footerYearLine.textContent = `© ${year} HandyHand`;
}

renderAll();

export { SERVICES };
