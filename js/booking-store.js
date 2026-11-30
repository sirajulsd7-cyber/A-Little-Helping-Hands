// In-memory booking state only. Never persisted to localStorage,
// sessionStorage, or cookies, and never logged to the console.

import { activeServices, findService } from "./catalog.js";

export function getCurrentSeason(date = new Date()) {
  const month = date.getMonth(); // 0 = Jan ... 11 = Dec
  if (month === 11 || month <= 1) return "winter";
  if (month >= 2 && month <= 4) return "spring";
  if (month >= 5 && month <= 7) return "summer";
  return "fall";
}

export function isEarlyDecember(date = new Date()) {
  return date.getMonth() === 11 && date.getDate() <= 14;
}

export function isServiceInSeason(service, date = new Date()) {
  const seasons = Array.isArray(service.seasons) ? service.seasons : ["all"];
  if (seasons.includes("all")) return true;
  const current = getCurrentSeason(date);
  if (seasons.includes(current)) return true;
  // Treat early December as overlapping with fall for leaf jobs
  if (isEarlyDecember(date) && seasons.includes("fall")) return true;
  return false;
}

export function formatBackInSeason(service) {
  const seasons = Array.isArray(service.seasons) ? service.seasons : [];
  const first = seasons.find((s) => s !== "all");
  return first ? `Back in ${first}` : "";
}

function getDefaultFilter() {
  const anyInSeason = activeServices().some((s) => isServiceInSeason(s));
  return anyInSeason ? "in-season" : "all";
}

export const bookingState = {
  selectedIds: [],
  activeFilter: getDefaultFilter(),
  suggestionDismissed: false,
  lastAddedId: null,
  panelOpen: false,
  step: "when", // "when" | "you" | "review" | "result"
  when: {
    day: null, // ISO date YYYY-MM-DD | "snowfall" | "flexible"
    window: null, // "After school" | "Weekend morning" | "Weekend afternoon" | "I'm flexible"
  },
  you: {
    name: "",
    phone: "",
    address: "",
    details: "",
    consent: false,
    areaOk: true,
  },
  result: null, // null | "success" | "error"
};

const listeners = new Set();

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function notify() {
  listeners.forEach((fn) => fn(bookingState));
}

export function getSelectedServices() {
  return bookingState.selectedIds.map(findService).filter(Boolean);
}

export function getEstimatedTotal() {
  return getSelectedServices().reduce((sum, s) => sum + s.price, 0);
}

export function hasWinterService() {
  return getSelectedServices().some((s) => s.category === "hiver");
}

export function toggleService(id) {
  const service = findService(id);
  if (!service) return false;
  const idx = bookingState.selectedIds.indexOf(id);
  let added = false;
  if (idx === -1) {
    bookingState.selectedIds.push(id);
    bookingState.lastAddedId = id;
    bookingState.suggestionDismissed = false;
    added = true;
  } else {
    bookingState.selectedIds.splice(idx, 1);
    if (bookingState.lastAddedId === id) {
      bookingState.lastAddedId = null;
    }
  }
  // If winter services were all removed and snowfall was selected, reset day
  if (!hasWinterService() && bookingState.when.day === "snowfall") {
    bookingState.when.day = null;
  }
  notify();
  return added;
}

export function addManyServices(ids) {
  let changed = false;
  ids.forEach((id) => {
    if (findService(id) && !bookingState.selectedIds.includes(id)) {
      bookingState.selectedIds.push(id);
      bookingState.lastAddedId = id;
      changed = true;
    }
  });
  if (changed) {
    bookingState.suggestionDismissed = false;
    notify();
  }
}

export function removeService(id) {
  const idx = bookingState.selectedIds.indexOf(id);
  if (idx === -1) return;
  bookingState.selectedIds.splice(idx, 1);
  if (!hasWinterService() && bookingState.when.day === "snowfall") {
    bookingState.when.day = null;
  }
  notify();
}

export function setFilter(filterId) {
  bookingState.activeFilter = filterId;
  notify();
}

export function dismissSuggestion() {
  bookingState.suggestionDismissed = true;
  notify();
}

export function getSuggestion() {
  if (bookingState.suggestionDismissed || !bookingState.lastAddedId) return null;
  const last = findService(bookingState.lastAddedId);
  if (!last) return null;
  const candidates = activeServices().filter(
    (s) => s.category === last.category && !bookingState.selectedIds.includes(s.id)
  );
  if (candidates.length === 0) return null;
  return candidates[0];
}

export function hasTypedDetails() {
  const { name, phone, address, details, consent } = bookingState.you;
  return Boolean(
    name.trim() || phone.trim() || address.trim() || details.trim() || consent
  );
}

export function resetAllBookingData() {
  bookingState.selectedIds = [];
  bookingState.lastAddedId = null;
  bookingState.suggestionDismissed = false;
  bookingState.when = { day: null, window: null };
  bookingState.you = {
    name: "",
    phone: "",
    address: "",
    details: "",
    consent: false,
    areaOk: true,
  };
  bookingState.result = null;
  bookingState.step = "when";
  notify();
}
