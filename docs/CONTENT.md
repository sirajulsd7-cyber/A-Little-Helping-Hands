# Content Document: Un Petit Coup de Main

> Document 2 of 8. This file holds all the user-facing copy, in French. Use it
> word for word, and do not invent or rephrase copy in code. Service names,
> prices and descriptions are not here: they come from `SERVICE_CATALOG.md`.

## Tone

Friendly, simple and polite. The customer is an adult neighbour, so address
them with *vous*. Keep sentences short and avoid technical words.

## 1. Page metadata

- **Title (browser tab):** Un Petit Coup de Main — Petits services de quartier
- **Meta description:** Petits travaux de jardin, d'hiver et de maison près de
  chez vous. Prix simples, demande en ligne, confirmation par un adulte
  responsable.
- **Language attribute:** fr

## 2. Header

- **Logo text:** Un Petit Coup de Main
- **Navigation links:** Services · Comment ça marche · Réserver
- **Header button:** Réserver

## 3. Hero

- **Eyebrow:** Petits services de quartier
- **Headline (H1):** Un petit coup de main près de chez vous !
- **Subheadline:** J'aide pour les petites tâches du jardin, de l'hiver et de
  la maison. Choisissez un service, envoyez votre demande, et un adulte
  responsable vous recontacte pour tout confirmer.
- **Primary button:** Voir les services
- **Secondary button:** Faire une demande
- **Tagline** (small, under the buttons): Petits services, petits prix,
  grandes ambitions.

## 4. Services section

- **Section title (H2):** Ce que je peux faire
- **Section intro:** Des prix simples, fixés à l'avance. Le détail de chaque
  tâche est confirmé avec vous avant le jour J.

**Category titles and subtitles:**

| Category | Subtitle |
|---|---|
| Jardin | Petits travaux extérieurs |
| Hiver | Neige légère uniquement |
| Maison | Petits coups de main autour de la maison |

- **Price label format:** `{prix} $`, for example `3 $`
- **Card button:** Choisir ce service. Clicking it pre-selects the service in
  the form and scrolls to the form.
- **Note under the services:** Les prix sont indiqués par tâche, pour une
  petite surface. Pour un travail plus grand, le prix est discuté avant de
  commencer.

## 5. How it works

- **Section title (H2):** Comment ça marche ?

| Step | Title | Text |
|---|---|---|
| 1 | Choisissez un service | Parcourez la liste et sélectionnez ce dont vous avez besoin. |
| 2 | Envoyez votre demande | Remplissez le petit formulaire, en moins d'une minute. |
| 3 | Un adulte vous recontacte | Un parent responsable vous appelle pour confirmer la tâche, le jour et l'heure. |
| 4 | C'est fait ! | Le travail est réalisé avec supervision, et vous payez une fois le service terminé. |

## 6. Safety note (block under "How it works")

- **Title:** La sécurité d'abord
- **Text:** Chaque demande est vérifiée et acceptée par un adulte. Les tâches
  restent simples et adaptées : pas de machines dangereuses, pas d'objets
  lourds, pas de travail en hauteur. La tonte se fait avec la tondeuse du
  client et sous la supervision d'un adulte.

## 7. Booking form

- **Section title (H2):** Faire une demande
- **Intro:** Remplissez ce formulaire. Un adulte responsable vous recontactera
  pour confirmer.
- **Live price line** (under the service select): Prix du service : `{prix} $`.
  Hide this line until a service is selected.
- **Consent checkbox** (required): J'accepte que mes informations soient
  utilisées uniquement pour répondre à ma demande. (Voir la confidentialité)
- **Submit button:** Envoyer ma demande
- **Button while sending:** Envoi en cours…
- **Note under the button:** Aucun paiement en ligne. Vous payez seulement une
  fois le service terminé.

### Validation messages

| Case | Message |
|---|---|
| Required field empty | Ce champ est obligatoire. |
| Invalid phone | Veuillez entrer un numéro de téléphone valide. |
| Date in the past | Veuillez choisir une date à partir d'aujourd'hui. |
| Consent not checked | Veuillez accepter pour envoyer votre demande. |

### Result messages

| State | Title | Text | Button |
|---|---|---|---|
| Success | Merci, votre demande est envoyée ! | Un adulte responsable vous recontactera bientôt pour confirmer le service, la date et l'heure. | Faire une autre demande |
| Error | Oups, la demande n'a pas pu être envoyée. | Vérifiez votre connexion et réessayez. Si le problème continue, réessayez un peu plus tard. | Réessayer |

### Form fields

| Field | Label | Placeholder | Required |
|---|---|---|---|
| name | Votre nom | Prénom et nom | Yes |
| phone | Numéro de téléphone | Pour vous rappeler | Yes |
| address | Adresse du service | Rue, ville | Yes |
| service | Service souhaité | Choisir un service | Yes |
| date | Date souhaitée | (none) | No |
| message | Précisions | Taille de la zone, accès, horaires… | No |

## 8. Privacy notice (section `#confidentialite`, short)

- **Title:** Confidentialité
- **Text:** Les informations envoyées par ce formulaire (nom, téléphone,
  adresse, service, date, message) servent uniquement à répondre à votre
  demande. Elles sont transmises à un adulte responsable, ne sont jamais
  affichées sur ce site, ne sont ni vendues ni partagées, et sont supprimées
  une fois la demande traitée. Pour faire supprimer vos informations,
  mentionnez-le lors de l'appel de confirmation.

> Final wording depends on open decisions in the Project Brief (§9): the
> region, the hosting location and the retention period. See
> `PRIVACY_SAFETY.md`.

## 9. Footer

- **Line 1:** Un Petit Coup de Main — by César
- **Line 2:** Petits services, petits prix, grandes ambitions.
- **Line 3:** Les demandes, rendez-vous et paiements sont gérés par un adulte
  responsable.
- **Link:** Confidentialité
- **Copyright:** © {année en cours} Un Petit Coup de Main

## 10. Copy that must never appear

- César's last name, age, school, photo or home address
- Reviews, star ratings, "X clients satisfaits" or any other invented number
- Promises of guaranteed time slots or availability
