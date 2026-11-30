# Service Catalog: Un Petit Coup de Main

> Document 3 of 8. This is the single source of truth for services. The
> service cards, the form dropdown and the live price line all read from this
> data, so a service, price or description must never be typed directly into
> HTML. Prices were set by César. Change them only when he or his father asks.
>
> **v2 (English):** names, descriptions and notes are translated to English.
> Every `id`, `category`, `price` and the active counts are unchanged from
> the French version — ids are stable keys and past submissions refer to
> them.

## Rules

- Prices are whole numbers in dollars and are shown as `${price}`.
- `id` is a stable, URL-safe key. Never rename it, because past submissions
  refer to it.
- `category` must be one of `jardin`, `hiver` or `maison`.
- The display order follows the order of the array.
- A `note` is optional. Show it as small text on the card when it is present.
- To hide a service without deleting it, set `active: false`.

## Categories

```json
[
  { "id": "jardin", "label": "Garden", "subtitle": "Small outdoor jobs", "icon": "leaf" },
  { "id": "hiver",  "label": "Winter", "subtitle": "Light snow only",   "icon": "snowflake" },
  { "id": "maison", "label": "Home", "subtitle": "Small helping hands around the house", "icon": "home" }
]
```

## Services

Each service includes these booking fields (set to `null` or `[]` when TBD):
- `duration`: estimated time (e.g. `"~20 min"`), or `null` if TBD
- `includes`: up to 3 short items
- `notIncluded`: up to 3 short items
- `sizeNote`: what the price covers (e.g. `"a small lawn"`), or `null` if TBD
- `customerProvides`: what the customer must supply (e.g. `"your lawn mower"`), or `null` if none stated
- `seasons`: array of `"fall"`, `"winter"`, `"spring"`, `"summer"`, or `"all"`
- `image`: image filename, or `null` until supplied

```json
[
  { "id": "tondre-pelouse",    "category": "jardin", "name": "Mow the lawn",                  "price": 3,  "description": "Mowing a small lawn.", "note": "With the customer's mower — I don't bring my own. Adult supervision.", "active": true, "duration": null, "includes": [], "notIncluded": [], "sizeNote": "a small lawn", "customerProvides": "your lawn mower", "seasons": ["spring", "summer"], "image": null },
  { "id": "ramasser-feuilles", "category": "jardin", "name": "Rake the leaves",               "price": 4,  "description": "Raking up dead leaves in the yard.", "active": true, "duration": null, "includes": [], "notIncluded": [], "sizeNote": null, "customerProvides": null, "seasons": ["fall"], "image": null },
  { "id": "arroser-plantes",   "category": "jardin", "name": "Water the plants",              "price": 2,  "description": "Watering outdoor plants and flowers.", "active": true, "duration": null, "includes": [], "notIncluded": [], "sizeNote": null, "customerProvides": null, "seasons": ["spring", "summer"], "image": null },
  { "id": "desherber",         "category": "jardin", "name": "Weed a small area",             "price": 3,  "description": "Pulling weeds from a small area.", "active": true, "duration": null, "includes": [], "notIncluded": [], "sizeNote": "a small area", "customerProvides": null, "seasons": ["spring", "summer"], "image": null },
  { "id": "balayer-terrasse",  "category": "jardin", "name": "Sweep a patio",                 "price": 3,  "description": "Sweeping a deck or patio.", "active": true, "duration": null, "includes": [], "notIncluded": [], "sizeNote": null, "customerProvides": null, "seasons": ["spring", "summer", "fall"], "image": null },

  { "id": "deneiger-entree",   "category": "hiver",  "name": "Shovel a small driveway",       "price": 5,  "description": "Shoveling snow from a small driveway.", "note": "Light snow only.", "active": true, "duration": null, "includes": [], "notIncluded": [], "sizeNote": "a small driveway", "customerProvides": null, "seasons": ["winter"], "image": null },
  { "id": "deneiger-escaliers","category": "hiver",  "name": "Shovel the outdoor steps",      "price": 3,  "description": "Clearing snow from outdoor steps.", "note": "Light snow only.", "active": true, "duration": null, "includes": [], "notIncluded": [], "sizeNote": null, "customerProvides": null, "seasons": ["winter"], "image": null },
  { "id": "deblayer-chemin",   "category": "hiver",  "name": "Clear a small path",            "price": 5,  "description": "Clearing a small path or walkway.", "note": "Light snow only.", "active": true, "duration": null, "includes": [], "notIncluded": [], "sizeNote": "a small path or walkway", "customerProvides": null, "seasons": ["winter"], "image": null },

  { "id": "ranger-garage",     "category": "maison", "name": "Tidy small items in a garage",  "price": 10, "description": "Sorting and tidying small, light items in the garage.", "active": true, "duration": null, "includes": [], "notIncluded": [], "sizeNote": null, "customerProvides": null, "seasons": ["all"], "image": null },
  { "id": "balayer-entree",    "category": "maison", "name": "Sweep an entryway",             "price": 5,  "description": "Sweeping the house's entryway.", "active": true, "duration": null, "includes": [], "notIncluded": [], "sizeNote": null, "customerProvides": null, "seasons": ["all"], "image": null },
  { "id": "nettoyer-meubles",  "category": "maison", "name": "Clean patio furniture",         "price": 3,  "description": "Cleaning outdoor tables and chairs.", "active": true, "duration": null, "includes": [], "notIncluded": [], "sizeNote": null, "customerProvides": null, "seasons": ["all"], "image": null },
  { "id": "ramasser-branches", "category": "maison", "name": "Help pick up branches",         "price": 2,  "description": "Picking up small, light branches.", "active": true, "duration": null, "includes": [], "notIncluded": [], "sizeNote": null, "customerProvides": null, "seasons": ["all"], "image": null },
  { "id": "meubles-legers",    "category": "maison", "name": "Help set up light furniture",   "price": 4,  "description": "Helping place light furniture.", "note": "Light furniture only, with an adult if needed.", "active": true, "duration": null, "includes": [], "notIncluded": [], "sizeNote": null, "customerProvides": null, "seasons": ["all"], "image": null }
]
```

## Dropdown format

Each option in the form shows `{name} — ${price}`. The submitted value is
the service `id`. The submission also includes the readable name and the
price, so the father sees them without having to look anything up.

## Counts (check these after any change)

- Total active services: **13**
- Jardin: 5 · Hiver: 3 · Maison: 5
