# HandyHand

Single-page static website for César's neighbourhood services, supervised by a responsible adult and hosted on Netlify or custom VPS with Node.js.

## How César updates the site

Everything César and a responsible adult can change lives in one file: **`js/site-config.js`**.

1. **Change a price or hide a service:** Open `js/site-config.js`, find the service in `SERVICES`, and update its `price` (whole dollars) or set `active: false` to hide it.
2. **Add days off or set hours:** In `AVAILABILITY`, add dates like `"2026-12-25"` to `busyDates`, or set `weekdayWindows` to pick which days and times are open.
3. **Set your neighbourhood area:** Set `SERVICE_AREA` to your postal code prefixes (for example `["H2X", "H2Y"]`), or leave it `null` to skip the area check.
4. **Update callback time, combos, or savings goal:** Edit `CALLBACK_HOURS`, `COMBOS`, or `SAVINGS_GOAL` in `js/site-config.js`. Leave any item as `null` or `[]` to keep it hidden.
5. **Refresh the no-JS fallback list:** Run `npm run build-options` before committing so the static `<select>` options in `index.html` stay in sync with `SERVICES`.
6. **Keep docs in sync:** If you add, remove, or reprice a service, update `docs/SERVICE_CATALOG.md` to match.
