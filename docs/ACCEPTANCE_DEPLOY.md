# Acceptance Checklist + Deploy Plan: Un Petit Coup de Main

> Document 8 of 8. v1 is done only when every box in Part A is checked in a
> real browser, on the deployed preview URL.

## Part A: Acceptance checklist

### Content and data

- [ ] All 13 services are shown: Jardin 5, Hiver 3, Maison 5.
- [ ] Every name, price and description matches `SERVICE_CATALOG.md` exactly.
- [ ] The mowing card says the customer's mower is used.
- [ ] The Hiver cards say "neige légère uniquement".
- [ ] All copy matches `CONTENT.md`. There is no lorem ipsum, invented text
  or English text.
- [ ] Nothing reveals César beyond his first name.
- [ ] There are no fake reviews, ratings or counts.

### Layout and design

- [ ] The layout is correct at 360, 390, 768, 1024, 1440 and 1920px, with no
  horizontal scroll.
- [ ] The service grid has 1, 2 and 3 columns at the specified breakpoints.
- [ ] Only design tokens are used. A search for raw hex values outside the
  token file finds nothing.
- [ ] The header stays sticky, and on mobile it shows only the logo and the
  "Réserver" button.
- [ ] With reduced motion turned on, smooth scrolling and animations are off.

### Behaviour

- [ ] "Choisir ce service" selects the right service, shows its price,
  scrolls to the form and moves focus.
- [ ] Every dropdown option shows `{name} — {price} $`, and the live price
  updates correctly.
- [ ] Each required field, if left empty, shows its message from
  `CONTENT.md`.
- [ ] An invalid phone number and a past date are both rejected with the
  correct messages.
- [ ] The form cannot be submitted without consent.
- [ ] The button is disabled and shows "Envoi en cours…" while the form is
  sending.
- [ ] A successful send shows the success panel, and "Faire une autre
  demande" resets the form.
- [ ] With the network turned off, the error panel appears, the typed data
  is kept, and "Réessayer" works.
- [ ] With JavaScript turned off, the form still submits and the thank-you
  page loads.
- [ ] A real test submission arrives in the father's email, including the
  service name and price.
- [ ] The honeypot is in place and spam filtering is turned on in the
  dashboard.

### Multi-step booking flow (v2.1)

- [ ] Selecting and deselecting a card updates the basket bar and the total; removing an item from the bar works.
- [ ] The details sheet/modal opens, adds or removes the service, and closes with focus returned.
- [ ] The default season filter is correct for today's date, and the fallback to "All" works.
- [ ] The snowfall option appears only when a winter service is in the basket.
- [ ] The day and window chips follow the control file (`js/site-config.js`), and every TBD fallback behaves as specified.
- [ ] The area check works when `serviceArea` is set and is skipped when it is `null`.
- [ ] Edit links, the stepper, and the browser/phone Back button all return to the right step without losing data.
- [ ] Escape asks for confirmation when data has been entered.
- [ ] Success and error panels both appear (including offline failure simulation), and data survives an error.
- [ ] A real test submission on the deploy preview arrives in the father's email with every hidden field filled (`services`, `services_readable`, `estimated_total`, `preferred_day`, `time_window`, `snowfall_request`).
- [ ] `localStorage`, `sessionStorage`, cookies, and the browser console contain no customer data.

### Privacy and security

- [ ] After a submission, `localStorage`, `sessionStorage` and cookies are
  empty.
- [ ] Nothing about the customer is printed to the browser console.
- [ ] There are no secrets in the repo, and `.env` is git-ignored.
- [ ] The privacy section is present and linked from the consent checkbox
  and the footer.
- [ ] There are no third-party trackers or analytics scripts.

### Accessibility and quality

- [ ] The whole page, including the form, can be used with the keyboard
  alone, and focus is always visible.
- [ ] Every input has a label, errors are linked to their fields, and result
  panels are announced.
- [ ] Lighthouse on mobile: Performance ≥ 90, Accessibility ≥ 95, Best
  Practices ≥ 95, SEO ≥ 90.
- [ ] There are no console errors and the HTML validates.

### Phase B only (SMS)

- [ ] A test submission sends one SMS, containing the service, price, name,
  phone and date.
- [ ] The customer's address is not in the SMS (unless the father has asked
  for it).
- [ ] If the SMS fails, the email still arrives.
- [ ] Function logs contain no customer data.
- [ ] The rate limit works: going past `SMS_MAX_PER_HOUR` skips SMS.

## Part B: Deploy plan

### Before the first deploy (the father decides; see Project Brief §9)

- Confirm the region, the email address that receives requests, and the
  domain choice.
- Create the GitHub repository. It should be private, owned by the father or
  by the user as admin.
- Create the Netlify account and choose whose name it is under.

### First deploy

- Push the repo with `docs/`, `CLAUDE.md`, `AGENTS.md` and the site files.
- In Netlify: import the repo, set the publish directory as in
  `netlify.toml`, and choose "no build command" (or the small
  catalog-generation script, if one is used).
- Deploy. Check the site at the temporary `*.netlify.app` URL.
- Forms: confirm that Netlify detected the booking form, add an email
  notification to the father's address, and turn on spam filtering.
- Send a real test request from a phone and confirm the email arrives. Then
  delete the test submission.
- Go through all of Part A on that URL.

### Domain (optional)

- Buy the domain the father chose.
- Add it in Netlify's domain settings and point DNS to Netlify.
- Wait for HTTPS to be issued automatically, then confirm it works.

### Recommended security headers (in `netlify.toml`)

- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `X-Frame-Options: DENY`
- A simple Content-Security-Policy that allows only the site's own origin,
  plus the font host if Google Fonts is used.

### Phase B (SMS) deploy

- The father creates an account with the SMS provider and buys a sending
  number. Note the monthly cost.
- Add the environment variables in the Netlify dashboard only:
  `SMS_PROVIDER_ACCOUNT_ID`, `SMS_PROVIDER_AUTH_TOKEN`, `SMS_FROM_NUMBER`,
  `NOTIFY_TO_NUMBER` and `SMS_MAX_PER_HOUR`.
- Deploy the function on a branch first and test it on the deploy preview.
- Once the Phase B items in Part A pass, merge to main.

### After launch

- The father checks submissions and deletes old ones, following the
  retention rule in `PRIVACY_SAFETY.md`.
- To change a price or service, edit only the catalog data, then redeploy
  and check.
- Watch the free-tier form limit. If requests grow past it, revisit the
  plan.
