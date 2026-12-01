// ============================================================================
// César's Control File — HandyHand
// Edit this file with your dad to update services, prices, days off, or goals.
// Keep the quotes ("") and commas (,) where they are, and never put private
// info (last name, age, school, or home address) in this file.
// ============================================================================

// The 3 service categories shown on the page.
export const CATEGORIES = [
  { id: "jardin", label: "Garden", subtitle: "Small outdoor jobs", icon: "leaf" },
  { id: "hiver", label: "Winter", subtitle: "Light snow only", icon: "snowflake" },
  { id: "maison", label: "Home", subtitle: "Small helping hands around the house", icon: "home" },
];

// All 13 services and their prices.
// To hide a service without deleting it, change `active: true` to `active: false`.
// Leave unknown details as `null` or `[]` so the site hides them cleanly.
export const SERVICES = [
  {
    id: "tondre-pelouse",
    category: "jardin",
    name: "Mow the lawn",
    price: 3,
    description: "Mowing a small lawn.",
    note: "With the customer's mower — I don't bring my own. Adult supervision.",
    active: true,
    duration: null,
    includes: [],
    notIncluded: [],
    sizeNote: "a small lawn",
    customerProvides: "your lawn mower",
    seasons: ["spring", "summer"],
    image: "tondre-pelouse.jpg",
  },
  {
    id: "ramasser-feuilles",
    category: "jardin",
    name: "Rake the leaves",
    price: 4,
    description: "Raking up dead leaves in the yard.",
    active: true,
    duration: null,
    includes: [],
    notIncluded: [],
    sizeNote: null,
    customerProvides: null,
    seasons: ["fall"],
    image: "ramasser-feuilles.jpg",
  },
  {
    id: "arroser-plantes",
    category: "jardin",
    name: "Water the plants",
    price: 2,
    description: "Watering outdoor plants and flowers.",
    active: true,
    duration: null,
    includes: [],
    notIncluded: [],
    sizeNote: null,
    customerProvides: null,
    seasons: ["spring", "summer"],
    image: "arroser-plantes.jpg",
  },
  {
    id: "desherber",
    category: "jardin",
    name: "Weed a small area",
    price: 3,
    description: "Pulling weeds from a small area.",
    active: true,
    duration: null,
    includes: [],
    notIncluded: [],
    sizeNote: "a small area",
    customerProvides: null,
    seasons: ["spring", "summer"],
    image: "desherber.jpg",
  },
  {
    id: "balayer-terrasse",
    category: "jardin",
    name: "Sweep a patio",
    price: 3,
    description: "Sweeping a deck or patio.",
    active: true,
    duration: null,
    includes: [],
    notIncluded: [],
    sizeNote: null,
    customerProvides: null,
    seasons: ["spring", "summer", "fall"],
    image: "balayer-terrasse.jpg",
  },
  {
    id: "deneiger-entree",
    category: "hiver",
    name: "Shovel a small driveway",
    price: 5,
    description: "Shoveling snow from a small driveway.",
    note: "Light snow only.",
    active: true,
    duration: null,
    includes: [],
    notIncluded: [],
    sizeNote: "a small driveway",
    customerProvides: null,
    seasons: ["winter"],
    image: "deneiger-entree.jpg",
  },
  {
    id: "deneiger-escaliers",
    category: "hiver",
    name: "Shovel the outdoor steps",
    price: 3,
    description: "Clearing snow from outdoor steps.",
    note: "Light snow only.",
    active: true,
    duration: null,
    includes: [],
    notIncluded: [],
    sizeNote: null,
    customerProvides: null,
    seasons: ["winter"],
    image: "deneiger-escaliers.jpg",
  },
  {
    id: "deblayer-chemin",
    category: "hiver",
    name: "Clear a small path",
    price: 5,
    description: "Clearing a small path or walkway.",
    note: "Light snow only.",
    active: true,
    duration: null,
    includes: [],
    notIncluded: [],
    sizeNote: "a small path or walkway",
    customerProvides: null,
    seasons: ["winter"],
    image: "deblayer-chemin.jpg",
  },
  {
    id: "ranger-garage",
    category: "maison",
    name: "Tidy small items in a garage",
    price: 10,
    description: "Sorting and tidying small, light items in the garage.",
    active: true,
    duration: null,
    includes: [],
    notIncluded: [],
    sizeNote: null,
    customerProvides: null,
    seasons: ["all"],
    image: "ranger-garage.jpg",
  },
  {
    id: "balayer-entree",
    category: "maison",
    name: "Sweep an entryway",
    price: 5,
    description: "Sweeping the house's entryway.",
    active: true,
    duration: null,
    includes: [],
    notIncluded: [],
    sizeNote: null,
    customerProvides: null,
    seasons: ["all"],
    image: "balayer-entree.jpg",
  },
  {
    id: "nettoyer-meubles",
    category: "maison",
    name: "Clean patio furniture",
    price: 3,
    description: "Cleaning outdoor tables and chairs.",
    active: true,
    duration: null,
    includes: [],
    notIncluded: [],
    sizeNote: null,
    customerProvides: null,
    seasons: ["all"],
    image: "nettoyer-meubles.jpg",
  },
  {
    id: "ramasser-branches",
    category: "maison",
    name: "Help pick up branches",
    price: 2,
    description: "Picking up small, light branches.",
    active: true,
    duration: null,
    includes: [],
    notIncluded: [],
    sizeNote: null,
    customerProvides: null,
    seasons: ["all"],
    image: "ramasser-branches.jpg",
  },
  {
    id: "meubles-legers",
    category: "maison",
    name: "Help set up light furniture",
    price: 4,
    description: "Helping place light furniture.",
    note: "Light furniture only, with an adult if needed.",
    active: true,
    duration: null,
    includes: [],
    notIncluded: [],
    sizeNote: null,
    customerProvides: null,
    seasons: ["all"],
    image: "meubles-legers.jpg",
  },
];

// When César can help.
// - weekdayWindows: list which windows are open on each day (0 = Sun ... 6 = Sat),
//   or leave as `null` to allow all days and all windows.
//   Example: { 1: ["After school"], 6: ["Weekend morning", "Weekend afternoon"] }
// - busyDates: list of dates César is away or busy, like ["2026-12-25"].
// - maxDaysAhead: how many days ahead neighbours can pick (14 = two weeks).
export const AVAILABILITY = {
  weekdayWindows: null,
  busyDates: [],
  maxDaysAhead: 14,
};

// Postal code prefixes close to home, e.g. ["H2X", "H2Y"], or `null` to skip the check.
export const SERVICE_AREA = null;

// How many hours it usually takes a responsible adult to call back, e.g. 24, or `null` for "soon".
export const CALLBACK_HOURS = null;

// Optional savings goal shown on the page, e.g. { label: "a new bike", current: 20, target: 100 }, or `null` to hide.
export const SAVINGS_GOAL = null;

// Optional service bundles, e.g. [{ id: "fall-cleanup", name: "Fall Cleanup", serviceIds: ["ramasser-feuilles", "ramasser-branches"], discount: 0 }], or [] to hide.
export const COMBOS = [];

// Safety rule: never show César's age on the site. Keep this `false`.
export const SHOW_AGE = false;
