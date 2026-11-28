# Technical Spec: Un Petit Coup de Main

> Document 5 of 8. This spec describes what to build and how it must behave.
> Before writing any code, the implementer reads all the documents in `docs/`.

## 1. Stack

- **Static site:** plain HTML, CSS and vanilla JavaScript, with no framework
  and no build step. Reasons: it is a single page, Netlify Forms works best
  with a form that is already in the static HTML, and there is nothing to
  maintain.
- **Service data:** `SERVICE_CATALOG.md` becomes a single data file (JSON, or
  a JS module that exports the arrays). Service cards and dropdown options
  are rendered from it.
- **No-JS fallback:** the dropdown options must also exist in the static HTML
  so that the form still works if JavaScript fails. Generate them from the
  same data with a small script that runs before deploy, and keep that
  script in the repo. Never edit the options by hand.
- **Hosting:** Netlify, deployed from the GitHub repo. Every push to `main`
  deploys to production, and pull requests get deploy previews.
- **Fonts:** Montserrat and Inter (per Design Spec v2), self-hosted or from
  Google Fonts with `display=swap`.
- **Icons:** inline SVGs from one set (Lucide).
- **No:** jQuery, CSS frameworks, analytics or trackers, cookies, or
  localStorage.

## 2. Suggested repo structure

- `docs/` holds all 8 documents.
- At the root: `CLAUDE.md`, `AGENTS.md`, `netlify.toml`, `.gitignore` and
  `.env.example`.
- The site itself: one HTML page, one stylesheet (tokens first), one script,
  the service data file, and an assets folder for fonts and icons.
- `netlify/functions/` is used in Phase B only.

## 3. Page behaviour

- Anchor navigation with smooth scrolling, turned off when the user has
  reduced motion enabled.
- Service cards are rendered from the data, grouped by category in catalog
  order, and only `active: true` services are shown.
- "Choisir ce service" on a card selects that service in the dropdown, shows
  the live price and scrolls to the form. It then moves keyboard focus to the
  name field, or to the first empty field.
- The live price line updates whenever the dropdown changes, and is hidden
  when nothing is selected.
- The footer year is computed at runtime.

## 4. Booking form: Phase A (launch)

### 4.1 Form setup

- The form has `name="booking"`, the Netlify form attribute and a honeypot
  field (hidden from humans, and with `aria-hidden` set).
- It includes the hidden `form-name` input that Netlify Forms requires.
- Fields: `name, phone, address, service, service_name, service_price, date,
  message, consent`.
- `service_name` and `service_price` are hidden fields filled in from the
  catalog when a service is chosen, so the father's email is readable on its
  own.

### 4.2 Validation

Run validation on the client before submitting, and show the messages from
`CONTENT.md` inline under each field.

- `name`: required, 2 to 80 characters.
- `phone`: required. Allow digits, spaces, `+`, `-`, `(` and `)`, with at
  least 10 digits once cleaned.
- `address`: required, 5 to 160 characters.
- `service`: required, and it must be an id that exists in the catalog.
- `date`: optional. If filled in, it must be today or later; set the input's
  `min` to today.
- `message`: optional, 500 characters maximum.
- `consent`: required.

### 4.3 Submission

- Submit with `fetch` as a URL-encoded POST to the page's own path, using the
  format Netlify Forms accepts. Do not navigate away from the page.
- While sending: disable the button and show the "Envoi en cours…" label.
- Success (2xx response): replace the form with the success panel. "Faire
  une autre demande" resets the form and shows it again.
- Failure (network error or non-2xx response): show the error panel and keep
  everything the user typed. "Réessayer" submits again.
- Never fail silently. Every path ends in a visible success or error state.
- No-JS fallback: a normal POST to a simple thank-you page.

### 4.4 Delivery

- In the Netlify dashboard, turn on email notifications for the `booking`
  form, sent to the father's address. This is set in the dashboard, not in
  code.
- Turn on Netlify's spam filtering.
- Check the free-tier submission limit before launch, and note it in
  `DEPLOY.md`.

## 5. Booking form: Phase B (SMS, later)

- Add a Netlify Function triggered by the `submission-created` event. This
  keeps the front end unchanged.
- The function:
  - Ignores any form other than `booking`.
  - Builds a short French SMS: "Nouvelle demande : {service_name}
    ({service_price} $) — {name}, {phone}, {date or 'date libre'}. Voir
    l'email pour l'adresse."
  - Sends the SMS through the provider's API to the father's number.
  - Logs only success or failure, never the customer data.
  - Lets the email notification keep working if the SMS fails.
  - The customer's address should go only in the email, not the SMS, unless
    the father asks for it.
  - Rate limit: if more than N SMS go out per hour, skip SMS and rely on
    email. N is set in an environment variable.
- Environment variables (names only): `SMS_PROVIDER_ACCOUNT_ID`,
  `SMS_PROVIDER_AUTH_TOKEN`, `SMS_FROM_NUMBER`, `NOTIFY_TO_NUMBER`,
  `SMS_MAX_PER_HOUR`.

## 6. Performance and quality targets

- Lighthouse on mobile: Performance ≥ 90, Accessibility ≥ 95, Best Practices
  ≥ 95, SEO ≥ 90.
- Total page weight under 300 KB, not counting fonts.
- Valid HTML. No console errors or warnings.
- Semantic landmarks: `header`, `nav`, `main`, `section` (each with a
  heading), `footer`.
- Every input has a `<label>`, errors are linked with `aria-describedby`, and
  the result panels use `role="status"` or `role="alert"`.

## 7. Configuration

- `netlify.toml`: sets the publish directory, and any security headers
  listed in `DEPLOY.md`.
- `.env.example`: the Phase B key names, with no values.
- `.gitignore`: `.env`, `node_modules` and OS files.

## 8. Out of scope

Payments, accounts, a database, an admin panel, multiple languages and any
third-party scripts.
