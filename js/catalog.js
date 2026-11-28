// Single source of truth for services and categories.
// Transcribed exactly from docs/SERVICE_CATALOG.md — do not hand-edit prices,
// names or descriptions anywhere else. To change a service, edit this file
// (and SERVICE_CATALOG.md to match), then run scripts/build-options.js.

export const CATEGORIES = [
  { id: "jardin", label: "Jardin", subtitle: "Petits travaux extérieurs", icon: "leaf" },
  { id: "hiver", label: "Hiver", subtitle: "Neige légère uniquement", icon: "snowflake" },
  { id: "maison", label: "Maison", subtitle: "Petits coups de main autour de la maison", icon: "home" },
];

export const SERVICES = [
  { id: "tondre-pelouse", category: "jardin", name: "Tondre la pelouse", price: 3, description: "Tonte d'une petite pelouse.", note: "Avec la tondeuse du client — je n'apporte pas la mienne. Supervision d'un adulte.", active: true },
  { id: "ramasser-feuilles", category: "jardin", name: "Ramasser les feuilles", price: 4, description: "Ramassage des feuilles mortes dans le jardin.", active: true },
  { id: "arroser-plantes", category: "jardin", name: "Arroser les plantes", price: 2, description: "Arrosage des plantes et des fleurs extérieures.", active: true },
  { id: "desherber", category: "jardin", name: "Désherber une petite zone", price: 3, description: "Retirer les mauvaises herbes d'une petite zone.", active: true },
  { id: "balayer-terrasse", category: "jardin", name: "Balayer une terrasse", price: 3, description: "Balayage d'une terrasse ou d'un patio.", active: true },

  { id: "deneiger-entree", category: "hiver", name: "Déneiger une petite entrée", price: 5, description: "Déneigement à la pelle d'une petite entrée.", note: "Neige légère uniquement.", active: true },
  { id: "deneiger-escaliers", category: "hiver", name: "Déneiger les escaliers extérieurs", price: 3, description: "Dégager la neige des marches extérieures.", note: "Neige légère uniquement.", active: true },
  { id: "deblayer-chemin", category: "hiver", name: "Déblayer un petit chemin", price: 5, description: "Dégager un petit chemin ou une allée piétonne.", note: "Neige légère uniquement.", active: true },

  { id: "ranger-garage", category: "maison", name: "Ranger de petits objets dans un garage", price: 10, description: "Trier et ranger de petits objets légers dans le garage.", active: true },
  { id: "balayer-entree", category: "maison", name: "Balayer une entrée", price: 5, description: "Balayage de l'entrée de la maison.", active: true },
  { id: "nettoyer-meubles", category: "maison", name: "Nettoyer les meubles de jardin", price: 3, description: "Nettoyage des tables et chaises de jardin.", active: true },
  { id: "ramasser-branches", category: "maison", name: "Aider à ramasser des branches", price: 2, description: "Ramasser de petites branches légères.", active: true },
  { id: "meubles-legers", category: "maison", name: "Aider à installer et placer des meubles légers", price: 4, description: "Aide pour placer des meubles légers.", note: "Meubles légers uniquement, avec un adulte si nécessaire.", active: true },
];

export function activeServicesByCategory(categoryId) {
  return SERVICES.filter((s) => s.category === categoryId && s.active);
}

export function findService(id) {
  return SERVICES.find((s) => s.id === id && s.active);
}
