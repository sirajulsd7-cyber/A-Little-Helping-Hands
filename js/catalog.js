// Single source of truth for services and categories.
// Transcribed exactly from docs/SERVICE_CATALOG.md — do not hand-edit prices,
// names or descriptions anywhere else. To change a service, edit this file
// (and SERVICE_CATALOG.md to match), then run scripts/build-options.js.

export const CATEGORIES = [
  { id: "jardin", label: "Garden", subtitle: "Small outdoor jobs", icon: "leaf" },
  { id: "hiver", label: "Winter", subtitle: "Light snow only", icon: "snowflake" },
  { id: "maison", label: "Home", subtitle: "Small helping hands around the house", icon: "home" },
];

export const SERVICES = [
  { id: "tondre-pelouse", category: "jardin", name: "Mow the lawn", price: 3, description: "Mowing a small lawn.", note: "With the customer's mower — I don't bring my own. Adult supervision.", active: true },
  { id: "ramasser-feuilles", category: "jardin", name: "Rake the leaves", price: 4, description: "Raking up dead leaves in the yard.", active: true },
  { id: "arroser-plantes", category: "jardin", name: "Water the plants", price: 2, description: "Watering outdoor plants and flowers.", active: true },
  { id: "desherber", category: "jardin", name: "Weed a small area", price: 3, description: "Pulling weeds from a small area.", active: true },
  { id: "balayer-terrasse", category: "jardin", name: "Sweep a patio", price: 3, description: "Sweeping a deck or patio.", active: true },

  { id: "deneiger-entree", category: "hiver", name: "Shovel a small driveway", price: 5, description: "Shoveling snow from a small driveway.", note: "Light snow only.", active: true },
  { id: "deneiger-escaliers", category: "hiver", name: "Shovel the outdoor steps", price: 3, description: "Clearing snow from outdoor steps.", note: "Light snow only.", active: true },
  { id: "deblayer-chemin", category: "hiver", name: "Clear a small path", price: 5, description: "Clearing a small path or walkway.", note: "Light snow only.", active: true },

  { id: "ranger-garage", category: "maison", name: "Tidy small items in a garage", price: 10, description: "Sorting and tidying small, light items in the garage.", active: true },
  { id: "balayer-entree", category: "maison", name: "Sweep an entryway", price: 5, description: "Sweeping the house's entryway.", active: true },
  { id: "nettoyer-meubles", category: "maison", name: "Clean patio furniture", price: 3, description: "Cleaning outdoor tables and chairs.", active: true },
  { id: "ramasser-branches", category: "maison", name: "Help pick up branches", price: 2, description: "Picking up small, light branches.", active: true },
  { id: "meubles-legers", category: "maison", name: "Help set up light furniture", price: 4, description: "Helping place light furniture.", note: "Light furniture only, with an adult if needed.", active: true },
];

export function activeServicesByCategory(categoryId) {
  return SERVICES.filter((s) => s.category === categoryId && s.active);
}

export function findService(id) {
  return SERVICES.find((s) => s.id === id && s.active);
}

export function lowestActivePrice() {
  const active = SERVICES.filter((s) => s.active);
  if (active.length === 0) return 0;
  return Math.min(...active.map((s) => s.price));
}
