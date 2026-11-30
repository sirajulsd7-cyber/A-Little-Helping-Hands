# Content Document: HandyHand

> Document 2 of 8. This file holds all the user-facing copy, in English. Use
> it word for word, and do not invent or rephrase copy in code. Service
> names, prices and descriptions are not here: they come from
> `SERVICE_CATALOG.md`.
>
> **v2 (English):** the site switched from French to English. The logo line
> "Little hand, big help" is now the site's tagline. The business name is
> "HandyHand." Prices display as `$3`, not `3 $`. Section order
> below follows the current build order, not the original numbering.

## Tone

Friendly, simple and polite. The customer is an adult neighbour. Keep
sentences short and avoid technical words.

## 1. Page metadata

- **Title (browser tab):** HandyHand — Small neighbourhood services
- **Meta description:** Small garden, winter and home jobs near you. Simple
  prices, an online request, confirmed by a responsible adult.
- **Language attribute:** en

## 2. Header

- **Logo text:** HandyHand
- **Navigation links:** Services · How it works · About · FAQ
- **Header button:** Book now

## 3. Hero

- **Eyebrow:** Small neighbourhood services
- **Headline (H1), line 1:** A little hand
- **Headline (H1), line 2 (italic, swoosh):** right next door!
- **Subheadline:** I help with small garden, winter and home tasks. Choose a
  service, send your request, and a responsible adult will get back to you to
  confirm everything.
- **Button:** Book now — from `${price}` (the lowest active price in the
  catalog, computed, never hardcoded)
- **Trust row** (3 items, each with a check icon):
  1. Fixed prices, shown upfront
  2. Confirmed by a responsible adult
  3. Pay only after the job is done
- **Tagline** (small, under the trust row): Little hand, big help.

> Note: the old two-button hero ("Voir les services" / "Faire une demande")
> is replaced by this single CTA + trust row pattern, matching the reference
> site's hero. Flagging this because it's a real change to the hero's
> structure, not just a translation.

## 4. How it works

- **Section title (H2, italic + swoosh on "4 simple steps"):** Book in 4
  simple steps

| Step | Title | Text |
|---|---|---|
| 1 | Choose a service | Browse the list and pick what you need. |
| 2 | Send your request | Fill in the short form, in under a minute. |
| 3 | A responsible adult calls you back | A responsible adult calls to confirm the task, the day and the time. |
| 4 | All done! | The job is done under supervision, and you pay once the service is complete. |

- **Button inside step 4's card:** Book now

### Safety note (block under "How it works", yellow-soft box)

- **Title:** Our safety commitment
- **Text:** Every request is checked and accepted by an adult. Tasks stay
  simple and suitable: no dangerous machines, no heavy objects, no work at
  height. Mowing is done with the customer's mower and under adult
  supervision.

## 5. Meet César (About HandyHand)

- **Section anchor:** `#about`
- **Eyebrow:** About HandyHand
- **Headline (H2, italic + swoosh on "César"):** Meet César
- **Story paragraph 1 (to be confirmed or rewritten by César in his own words):**
  Hi, I'm César! HandyHand is my very first business. I help my neighbours with small jobs around the house and yard, and I earn my own money doing them well.
- **Story paragraph 2 (to be confirmed or rewritten by César in his own words):**
  A responsible adult from my family checks every request, talks with you on the phone, and supervises the work. That way you can book with peace of mind.
- **Promise list title:** My promise to you
- **Promises:**
  1. I show up when we agreed.
  2. I do every job carefully.
  3. My prices are simple and fair.
- **Button (secondary):** Send a request (scrolls to `#book`)
- **Visual:** Logo artwork on a navy panel with white inner outline. No photo of César.
- **Savings goal:** Displayed under promises only if `SAVINGS_GOAL` in `js/site-config.js` is set.

## 6. Seasons bento

- **Section title (H2, italic on "every season"):** A helping hand for every
  season
- **Link on each tile:** See services (scrolls to the matching service
  category)

| Row | Title | Text |
|---|---|---|
| Fall | Fall | Leaves piling up? I'll rake them so your yard stays clean. |
| Winter | Winter | Small driveway, steps or path: I'll clear the light snow. |
| Spring & summer | Spring & summer | Watering, weeding, and mowing with your mower. Your yard is in good hands. |
| Home | Home | Garage, entryway, patio furniture: help with the small jobs. |

## 6. Services section

- **Section title (H2):** What I can help with
- **Section intro:** Simple prices, fixed in advance. The details of each
  task are confirmed with you before the day.

**Category titles and subtitles:**

| Category | Subtitle |
|---|---|
| Garden | Small outdoor jobs |
| Winter | Light snow only |
| Home | Small helping hands around the house |

- **Price label format:** `${price}`, for example `$3`
- **Card button:** Choose this service. Clicking it pre-selects the service
  in the form, scrolls to the form and moves focus.
- **Note under the services:** Prices are shown per task, for a small area.
  For a bigger job, the price is discussed before starting.

## 7. Why choose us

- **Section title (H2, italic on "big"):** Small prices, big help
- **Paragraph:** A simple, honest service made for neighbours. You know
  exactly what you'll pay before you book.
- **Checklist** (yellow check badges):
  1. Clear price for every job
  2. Every request checked by an adult
  3. No online payment
  4. Simple, safe tasks

## 8. Safety panel

- **Section title (H2):** Safety first
- **Text:** Every request is checked and accepted by a responsible adult.
  Jobs stay simple: no dangerous machines, no heavy lifting, no work at
  height, and light snow only. Mowing is done with your mower, with an adult
  supervising.
- **Button:** Send a request

## 9. Regular help

- **Section title (H2, italic on "regular basis"):** Need help on a regular
  basis?
- **Paragraph:** Watering while you're on vacation, raking every week in the
  fall, clearing snow after each light snowfall. Just mention it in the
  "Details" field of the form.
- **Point 1:** An adult will check with you what's possible.
- **Point 2:** You pay the same price per job.
- **Card line:** Tell us what you need.
- **Card button:** Send a request

## 10. Booking form

- **Section title (H2):** Send a request
- **Intro:** Fill in this form. A responsible adult will get back to you to
  confirm.
- **Live price line** (under the service select): Service price: `${price}`.
  Hide this line until a service is selected.
- **Consent checkbox** (required): I agree that my information will be used
  only to answer my request. (See our privacy notice)
- **Submit button:** Send my request
- **Button while sending:** Sending…
- **Note under the button:** No online payment. You pay only once the
  service is complete.

### Validation messages

| Case | Message |
|---|---|
| Required field empty | This field is required. |
| Invalid phone | Please enter a valid phone number. |
| Date in the past | Please choose a date from today onward. |
| Consent not checked | Please agree to send your request. |

### Result messages

| State | Title | Text | Button |
|---|---|---|---|
| Success | Thanks, your request has been sent! | A responsible adult will get back to you soon to confirm the service, date and time. | Send another request |
| Error | Oops, your request couldn't be sent. | Check your connection and try again. If the problem continues, try again a little later. | Try again |

### Form fields

| Field | Label | Placeholder | Required |
|---|---|---|---|
| name | Your name | First and last name | Yes |
| phone | Phone number | So we can call you back | Yes |
| address | Service address | Street, city | Yes |
| service | Service wanted | Choose a service | Yes |
| date | Preferred date | (none) | No |
| message | Details | Area size, access, timing… | No |

## 11. FAQ

- **Section title (H2, italic on "questions"):** Common questions

### Group: Services

- **Q:** What services do you offer?
  **A:** Small yard, winter and home jobs. The full list and prices are in
  the Services section.
- **Q:** Do I need to provide the equipment?
  **A:** For mowing, yes: it's done with your mower. For other jobs,
  equipment is confirmed with you on the call.
- **Q:** What if the job is bigger than expected?
  **A:** Listed prices are for a small area. For bigger jobs, the price is
  agreed with you before any work starts.

### Group: Booking & payment

- **Q:** How do I book?
  **A:** Fill in the request form. A responsible adult will call you to
  confirm the job, the day and the time.
- **Q:** When do I pay?
  **A:** Only after the job is done, directly with the responsible adult.
  There's no online payment.
- **Q:** Can I cancel?
  **A:** Yes. Nothing is paid upfront, so cancelling costs nothing. Just let
  the responsible adult know.
- **Q:** What if the weather is bad?
  **A:** If it isn't safe to work, the responsible adult will suggest
  another time.

### Group: Safety & privacy

- **Q:** Who supervises the work?
  **A:** A responsible adult checks every request, supervises the work, and
  handles bookings and payment.
- **Q:** What happens to my information?
  **A:** It's used only to answer your request. It's never shown on the
  site, and it's deleted once your request is handled.

## 12. Privacy notice (section `#privacy`, short)

- **Title:** Privacy
- **Text:** The information sent through this form (name, phone, address,
  service, date, message) is used only to answer your request. It is passed
  to a responsible adult, never shown on this site, never sold or shared, and
  deleted once your request has been handled. To have your information
  deleted, just mention it during the confirmation call.

> Final wording depends on open decisions in the Project Brief (§9): the
> region, the hosting location and the retention period. See
> `PRIVACY_SAFETY.md`.

## 13. Footer

- **Line 1:** HandyHand — by César
- **Line 2:** Little hand, big help.
- **Line 3:** Requests, appointments and payments are handled by a
  responsible adult.
- **Link:** Privacy
- **Copyright:** © {current year} HandyHand

## 14. Copy that must never appear

- César's last name, age, school, photo or home address
- Reviews, star ratings, "X happy customers" or any other invented number
- Promises of guaranteed time slots or availability

## 15. Booking flow copy (v2.1)

Use this copy word for word in the multi-service selection and booking panel:

- **Filter chips:** `In season now` · `Yard` · `Winter` · `Home` · `All`
- **Status badges:** `In season now` · `Your mower` · `Light snow only`
- **Out-of-season note:** `Back in {season}`
- **Card button:** `Add` · `Added ✓`
- **Details link:** `Details`
- **Details headings:** `What's included` · `Not included` · `Price is for` · `What I need from you`
- **Details buttons:** `Add to my request` · `Remove`
- **Basket bar:** `{n} service · ${total} · Continue` / `{n} services · ${total} · Continue`
- **Suggestion:** `Often added: {name} · ${price}`   **Button:** `+ Add`
- **Combo price label:** `Total ${sum}` (only if `discount > 0`: `Save ${discount}`)

- **Panel title:** `Your request`
- **Stepper:** `Services` · `When` · `You` · `Review`
- **Leave confirmation:** `Leave your request? Your details will be cleared.`   **Buttons:** `Leave` · `Stay`

### When
- **Heading:** `When works for you?`
- **Helper:** `This is your preferred time. A responsible adult will call to confirm.`
- **Windows:** `After school` · `Weekend morning` · `Weekend afternoon` · `I'm flexible`
- **Snow option:** `After the next light snowfall`
- **Fully booked:** `I'm fully booked for the next two weeks. Choose "I'm flexible" and send your request anyway.`

### You
- **Heading:** `Where can I help?`
- **Area OK:** `Great, you're in my area!`
- **Out of area:** `Sorry, I only help close to home for now.`

### Review
- **Heading:** `Check your request`
- **Total label:** `Estimated total`
- **Edit link:** `Edit`
- **Trust line:** `No online payment · Pay after the job · Free to cancel`
- **Button:** `Send request`   **While sending:** `Sending…`

### Success
- **Title:** `Request sent!`
- **What happens next:**
  1. `A responsible adult will call you within {callbackHours} hours.` (if `null`: `A responsible adult will call you soon.`)
  2. `You agree on the time together.`
  3. `The job gets done, and you pay after.`
- **Buttons:** `Book another service` · `Back to the page`

### Error
- **Title:** `Your request didn't go through.`
- **Text:** `Check your connection and try again. Your details are still here.`
- **Button:** `Try again`

### Savings goal (only if set)
- `I'm saving for {label}`   `${current} of ${target}`
