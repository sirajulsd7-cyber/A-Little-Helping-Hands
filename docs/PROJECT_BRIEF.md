# Project Brief: Un Petit Coup de Main

> Document 1 of 8. The other documents follow from this one. If any document contradicts this brief, this brief wins until it is updated.

## 1. Summary

**Un Petit Coup de Main**, "by César", is a single-page website for a small neighbourhood services business run by César (age 12), with his father supervising.

The site shows the services César offers and their prices, and it lets a neighbour send a booking request. Each request goes to César's father. He contacts the customer, confirms the job, oversees the work and handles payment.

**Tagline:** *Petits services, petits prix, grandes ambitions.*
**Site language:** French.
**Currency:** dollars ($). The exact country and region are still to be confirmed (see §9).

## 2. Goal

Give César a simple, trustworthy page he can share with neighbours, so that people can:

1. See what he can do and how much it costs.
2. Send a booking request in under one minute.
3. Get a reply from a responsible adult.

**Definition of success for v1:** a real neighbour opens the site on a phone, picks a service, submits the form, and César's father receives the request.

## 3. Users

| User | What they need |
|---|---|
| **Customer** (neighbour, adult, usually on a phone) | Understand the services and prices quickly, then send a request easily |
| **César** (owner) | A page he is proud of and can share. He does not handle customer data. |
| **Father** (operator and guardian) | Receives every request with the details he needs to call back. He controls all contact, scheduling and payment. |

## 4. Services and prices (set by César)

The site launches with 13 services in 3 categories.

**Jardin**
| Service | Price |
|---|---|
| Tondre la pelouse (with the customer's mower; César does not bring one) | 3 $ |
| Ramasser les feuilles | 4 $ |
| Arroser les plantes | 2 $ |
| Désherber une petite zone | 3 $ |
| Balayer une terrasse | 3 $ |

**Hiver**
| Service | Price |
|---|---|
| Déneiger une petite entrée | 5 $ |
| Déneiger les escaliers extérieurs | 3 $ |
| Déblayer un petit chemin | 5 $ |

**Maison**
| Service | Price |
|---|---|
| Ranger de petits objets dans un garage | 10 $ |
| Balayer une entrée | 5 $ |
| Nettoyer les meubles de jardin | 3 $ |
| Aider à ramasser des branches | 2 $ |
| Aider à installer et placer des meubles légers | 4 $ |

The Service Catalog (document 3) is the single source of truth for this data once it exists.

## 5. Scope for v1

**In scope**
- One responsive page, built mobile-first: Header → Hero → Services (Jardin / Hiver / Maison) → Comment ça marche → Booking form → Footer
- Service cards showing the name, price and a short description
- A booking form with these fields: name, phone, address, service (with its price shown), preferred date and an optional message
- The request is delivered to the father: by email first, by SMS later (see §7)
- A clear message after submitting, for both success and failure
- A short privacy notice and a safety note
- Navy and yellow foam-finger brand identity (navy #021B51, yellow #FACF08), based on the official logo (see Design Spec v2)

**Out of scope for v1**
- Online payment
- User accounts, logins or dashboards
- A marketplace or multiple sellers
- Reviews or testimonials (none exist yet, and fake ones are not allowed)
- Multiple languages
- A blog, a CMS or an admin panel

## 6. Customer journey

Visit the site → browse the services → pick one → fill in the form → submit → see a confirmation → the father receives the request → he calls the customer to confirm the time and job → César does the job under supervision → the customer pays after the job (offline).

## 7. Delivery of requests (phased)

- **Phase A (launch):** form submissions go to the father's email, using a free form handler on the host (Netlify Forms).
- **Phase B (later):** an SMS notification to the father's phone through a serverless function and an SMS provider. The father's account pays for it.

The site must be fully usable at the end of Phase A. Phase B is an upgrade, not a blocker for launch.

## 8. Non-negotiable rules

1. **Child safety and privacy**
   - César's full name, photo, school and home address never appear on the site.
   - Customer address and phone number go only to the father. They are never displayed on the site, stored in the browser or logged publicly.
2. **Adult in control.** All contact, scheduling and payment go through the father, and the site's copy must say so.
3. **No fabricated content.** No fake reviews, fake counters or invented claims.
4. **No secrets in code.** The phone number, email address and API keys live only in environment variables.
5. **The form never fails silently.** The user always sees whether the request went through.
6. **Mobile-first and accessible.** Text must be readable, the form must work with a keyboard, and there must be enough colour contrast.

## 9. Open decisions (must be answered by the father before build)

- [ ] Country and region: Quebec, another part of Canada, or somewhere else? This affects privacy-notice wording and the currency label.
- [ ] Which email address receives requests in Phase A?
- [ ] Domain: buy one (e.g. `unpetitcoupdemain.ca`), or use the free `*.netlify.app` address?
- [ ] Whose name are the Netlify and GitHub accounts under?
- [x] Logo: foam-finger logo supplied. Vector version still needed (see Design Spec §11).
- [ ] Brand questions raised by the logo (language, city, car wash and bins icons, name): see Design Spec §11.
- [ ] Phase B: will SMS be added, and through which provider?

## 10. Related documents

1. Project Brief (this document)
2. Content Document: final French copy
3. Service Catalog: structured service data
4. Design Spec
5. Technical Spec
6. Privacy & Safety Rules
7. CLAUDE.md + AGENTS.md
8. Acceptance Checklist + Deploy Plan
