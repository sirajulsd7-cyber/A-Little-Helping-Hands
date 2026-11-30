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

### 4.1 Multi-step booking flow and form setup

- Customers select one or more services as cards in `#services`, see a running total in the sticky/floating basket bar, and open the `"Your request"` booking panel (`Services → When → You → Review`).
- The static HTML includes `<form name="booking">` with `data-netlify="true"`, `netlify-honeypot="bot-field"`, and the hidden `form-name` input so Netlify Forms detects every field at deploy.
- Hidden fields populated before submission:
  - `services`: comma-separated service ids (e.g. `"ramasser-feuilles,ramasser-branches"`)
  - `services_readable`: readable summary (e.g. `"Rake the leaves $4, Help pick up branches $2"`)
  - `estimated_total`: numeric total in dollars (e.g. `"6"`)
  - `preferred_day`: ISO date (`YYYY-MM-DD`), `"snowfall"`, or `"flexible"`
  - `time_window`: chosen window label (e.g. `"After school"`, `"Weekend morning"`, `"Weekend afternoon"`, `"I'm flexible"`), or empty if `"snowfall"`
  - `snowfall_request`: `"yes"` or `"no"`
- Visible fields: `name`, `phone`, `address`, `details` (optional), `consent`.
- No-JS fallback: the static form in `#book` keeps a `<select name="service">` with generated `<option>`s plus visible `name`, `phone`, `address`, `date`, `details`, and `consent` fields posting to `/gracias.html`.

### 4.2 Validation

Validate each field when it loses focus (`blur`), and again before advancing steps or submitting. Show errors with an icon and text linked via `aria-describedby`.

- `name`: required, 2 to 80 characters.
- `phone`: required. Allow digits, spaces, `+`, `-`, `(` and `)`, with at least 10 digits once cleaned.
- `address`: required, 5 to 160 characters. If `serviceArea` is set in `js/site-config.js`, check for a postal code matching a listed prefix; if missing or non-matching, show the out-of-area message and disable Continue.
- `details`: optional, 500 characters maximum.
- `consent`: required.

### 4.3 Submission

- Submit with `fetch` as a URL-encoded POST to the page's own path, using the format Netlify Forms accepts. Do not navigate away from the page.
- While sending: disable the `"Send request"` button, show a spinner, and read `"Sending…"`.
- Success (2xx response): show the success panel (`Request sent!`) with either the `callbackHours` copy or the `"soon"` copy. `"Book another service"` clears the basket and all fields and returns to `#services`. `"Back to the page"` closes the panel.
- Failure (network error or non-2xx response): show the error panel (`Your request didn't go through.`) and keep all entered data. `"Try again"` resubmits.
- Never fail silently. Every path ends in a visible success or error state.
- State lives in memory only — never in `localStorage`, `sessionStorage`, or cookies, and never logged to the console.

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
