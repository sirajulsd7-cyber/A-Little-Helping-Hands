# Privacy & Safety Rules: Un Petit Coup de Main

> Document 6 of 8. These rules are non-negotiable. If a feature conflicts
> with them, the feature changes. This document is a practical guide, not
> legal advice; the father should check local rules once the region is
> confirmed.

## 1. Protecting César (a minor)

- The site must never show: his last name, age, school, photo, voice or
  video, home address, personal phone number or personal email.
- He appears only as "by César" (first name only).
- He is never the contact point. All replies come from the father.
- Do not embed social media accounts that belong to César.

## 2. Customer data

- **Collected:** name, phone, service address, service, preferred date
  (optional), message (optional), and consent. **Purpose:** answering that
  one request. It is not used for marketing, newsletters or anything else.

**Rules:**

- Collect only the fields above. Do not add analytics that capture form
  contents.
- Submissions go only to the father, by email in Phase A and by SMS in
  Phase B.
- Customer data is never shown on the site, never written to `localStorage`,
  `sessionStorage` or cookies, and never printed to the browser console.
- Do not log submission contents in serverless function logs. Log the event
  type and success or failure only.
- **Retention:** delete a submission from the host dashboard once the job is
  done or declined. Nothing should be kept longer than the father's chosen
  limit (suggested: 90 days). The final number is the father's decision.
- If a customer asks for their data to be deleted, delete it right away.
- The form requires a consent checkbox, and the privacy notice is linked
  next to it.

## 3. Region-specific notes (to confirm)

- If the site serves Quebec: Quebec's privacy law (Law 25) expects a clear
  privacy notice, a named person responsible for personal information (the
  father) and a reasonable retention practice. Add the father's role
  ("responsable des renseignements personnels") to the notice. Do not add
  his name or phone number unless he decides to.
- If the site serves elsewhere in Canada, or another country: adjust the
  notice wording to match.
- Hosting location: Netlify may store form submissions outside the
  customer's country. Mention this in one line of the privacy notice once
  the host is confirmed.

## 4. Secrets

- The father's email address, his phone number and every API key live only
  in environment variables on the host.
- `.env` files are git-ignored, and only a `.env.example` listing key names
  (no values) is committed.
- Never paste secret values into chat, issues, commits or code comments.

## 5. Spam and abuse

- Use a honeypot field on the form, and turn on the host's spam filter.
- Add a captcha only if spam actually shows up.
- Phase B: rate-limit SMS sending, so that a spam flood cannot run up the
  bill.

## 6. Job safety (shown on the site and followed in real life)

- Every job is checked and accepted by an adult before César goes.
- Not allowed: dangerous machines without an adult, heavy objects, ladders or
  any work at height, roofs, chemicals or weed killers, and heavy or icy
  snow.
- Mowing is done only with the customer's mower and under adult supervision.
- An adult knows where César is for every job. Going into a stranger's home
  without the father is not allowed.
- Payment is collected by or with the father, after the job, and offline.

## 7. Content honesty

- No fake reviews, ratings, customer counts or availability promises.
- Prices on the site must match the Service Catalog exactly.
