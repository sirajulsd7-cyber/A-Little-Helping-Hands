# Service Catalog: Un Petit Coup de Main

> Document 3 of 8. This is the single source of truth for services. The
> service cards, the form dropdown and the live price line all read from this
> data, so a service, price or description must never be typed directly into
> HTML. Prices were set by César. Change them only when he or his father asks.

## Rules

- Prices are whole numbers in dollars and are shown as `{price} $`.
- `id` is a stable, URL-safe key. Never rename it, because past submissions
  refer to it.
- `category` must be one of `jardin`, `hiver` or `maison`.
- The display order follows the order of the array.
- A `note` is optional. Show it as small text on the card when it is present.
- To hide a service without deleting it, set `active: false`.

## Categories

```json
[
  { "id": "jardin", "label": "Jardin", "subtitle": "Petits travaux extérieurs", "icon": "leaf" },
  { "id": "hiver",  "label": "Hiver",  "subtitle": "Neige légère uniquement",   "icon": "snowflake" },
  { "id": "maison", "label": "Maison", "subtitle": "Petits coups de main autour de la maison", "icon": "home" }
]
```

## Services

```json
[
  { "id": "tondre-pelouse",    "category": "jardin", "name": "Tondre la pelouse",                  "price": 3,  "description": "Tonte d'une petite pelouse.", "note": "Avec la tondeuse du client — je n'apporte pas la mienne. Supervision d'un adulte.", "active": true },
  { "id": "ramasser-feuilles", "category": "jardin", "name": "Ramasser les feuilles",              "price": 4,  "description": "Ramassage des feuilles mortes dans le jardin.", "active": true },
  { "id": "arroser-plantes",   "category": "jardin", "name": "Arroser les plantes",                "price": 2,  "description": "Arrosage des plantes et des fleurs extérieures.", "active": true },
  { "id": "desherber",         "category": "jardin", "name": "Désherber une petite zone",          "price": 3,  "description": "Retirer les mauvaises herbes d'une petite zone.", "active": true },
  { "id": "balayer-terrasse",  "category": "jardin", "name": "Balayer une terrasse",               "price": 3,  "description": "Balayage d'une terrasse ou d'un patio.", "active": true },

  { "id": "deneiger-entree",   "category": "hiver",  "name": "Déneiger une petite entrée",         "price": 5,  "description": "Déneigement à la pelle d'une petite entrée.", "note": "Neige légère uniquement.", "active": true },
  { "id": "deneiger-escaliers","category": "hiver",  "name": "Déneiger les escaliers extérieurs",  "price": 3,  "description": "Dégager la neige des marches extérieures.", "note": "Neige légère uniquement.", "active": true },
  { "id": "deblayer-chemin",   "category": "hiver",  "name": "Déblayer un petit chemin",           "price": 5,  "description": "Dégager un petit chemin ou une allée piétonne.", "note": "Neige légère uniquement.", "active": true },

  { "id": "ranger-garage",     "category": "maison", "name": "Ranger de petits objets dans un garage", "price": 10, "description": "Trier et ranger de petits objets légers dans le garage.", "active": true },
  { "id": "balayer-entree",    "category": "maison", "name": "Balayer une entrée",                 "price": 5,  "description": "Balayage de l'entrée de la maison.", "active": true },
  { "id": "nettoyer-meubles",  "category": "maison", "name": "Nettoyer les meubles de jardin",     "price": 3,  "description": "Nettoyage des tables et chaises de jardin.", "active": true },
  { "id": "ramasser-branches", "category": "maison", "name": "Aider à ramasser des branches",      "price": 2,  "description": "Ramasser de petites branches légères.", "active": true },
  { "id": "meubles-legers",    "category": "maison", "name": "Aider à installer et placer des meubles légers", "price": 4, "description": "Aide pour placer des meubles légers.", "note": "Meubles légers uniquement, avec un adulte si nécessaire.", "active": true }
]
```

## Dropdown format

Each option in the form shows `{name} — {price} $`. The submitted value is
the service `id`. The submission also includes the readable name and the
price, so the father sees them without having to look anything up.

## Counts (check these after any change)

- Total active services: **13**
- Jardin: 5 · Hiver: 3 · Maison: 5
