// Re-exports the service catalog from César's control file (js/site-config.js)
// and provides small read-only helper functions.

import { CATEGORIES, SERVICES } from "./site-config.js";

export { CATEGORIES, SERVICES };

export function activeServices() {
  return SERVICES.filter((s) => s.active);
}

export function activeServicesByCategory(categoryId) {
  return SERVICES.filter((s) => s.category === categoryId && s.active);
}

export function findService(id) {
  return SERVICES.find((s) => s.id === id && s.active);
}

export function lowestActivePrice() {
  const active = activeServices();
  if (active.length === 0) return 0;
  return Math.min(...active.map((s) => s.price));
}
