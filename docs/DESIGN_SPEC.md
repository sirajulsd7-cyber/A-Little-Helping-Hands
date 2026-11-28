# Design Spec: Un Petit Coup de Main (v2: Foam-Finger brand)

> Document 4 of 8. **v2 replaces the v1 blue–purple gradient.** The brand now comes from the official logo: a navy foam finger with yellow and white details and the line "Little hand, big help".
> Feel: bold, sporty, friendly and local. It should read like a team cheering for the neighbourhood, while staying clean enough for an adult to trust.

## 1. Brand core
- **Mark:** a foam finger ("#1" hand). Navy body, thick white outline, white line details, and Canadian / local skyline icons on the finger.
- **Brand line:** "Little hand, big help" (in the logo). The French version, "Un petit coup de main", is the business name. See the open decision in §11.
- **Personality:** energetic, helpful, proud and honest. Not childish, and not corporate.
- **Brand devices**, taken from the logo and reused on the site:
  1. **Thick white outline** around navy shapes, like a sticker or badge.
  2. **Yellow swoosh underline** under key words and headings.
  3. **Yellow "spark" lines** (three short strokes) to highlight one thing per section at most.
  4. **White line icons** on navy, separated by thin vertical dividers, as in the icon row of the logo.

## 2. Colour tokens
Colours were measured from the logo file. Use tokens only, and never hardcode hex values in components.

| Token | Value | Role |
|---|---|---|
| `--color-navy` | #021B51 | **Primary.** Header text, headings, footer, dark sections, logo body |
| `--color-navy-700` | #0B2C78 | Hover and pressed state for navy surfaces |
| `--color-blue-link` | #1D47B8 | Links and small interactive text on light backgrounds |
| `--color-yellow` | #FACF08 | **Accent.** Main CTA background, swooshes, sparks, price badges |
| `--color-yellow-600` | #E0B800 | Hover and pressed state for yellow buttons |
| `--color-yellow-soft` | #FFF5CC | Highlight backgrounds (selected card, safety note) |
| `--color-gold-text` | #8A6A00 | The only "yellow" allowed as text on white |
| `--color-white` | #FFFFFF | Page background, outlines, text on navy |
| `--color-ice` | #EEF2FA | Alternate section background |
| `--color-surface` | #F6F8FC | Form background, card hover background |
| `--color-muted` | #4F5B76 | Secondary text |
| `--color-navy-200` | #B9C4DD | Muted text and dividers on navy backgrounds |
| `--color-border` | #DDE3EF | Card and input borders (decorative only) |
| `--color-success` | #15703F | Success state |
| `--color-error` | #B42318 | Error state |

### Contrast (WCAG AA, measured)
| Pair | Ratio | Allowed use |
|---|---|---|
| Navy on white | 16.4:1 | All text |
| White on navy | 16.4:1 | All text |
| **Yellow on navy** | 10.9:1 | All text, including headings, buttons and badges |
| **Navy on yellow** | 10.9:1 | All text. This is the main CTA style. |
| Navy on yellow-soft | 15.0:1 | All text |
| Blue-link on white / ice | 7.9 / 7.1:1 | Links |
| Muted on white / ice | 6.8 / 6.1:1 | Secondary text |
| Navy-200 on navy | 9.4:1 | Secondary text on dark |
| Gold-text on white | 5.1:1 | Small highlight words on light |
| **Yellow on white** | **1.6:1** | **Never for text or icons.** Decorative swooshes only, and only next to navy. |

### Colour balance
Roughly 60% white or ice, 30% navy and 10% yellow. Yellow is the spark: if everything is yellow, nothing stands out. Each screen gets **one** yellow CTA.

## 3. Typography
The logo uses a heavy, slightly italic sans. The website matches it for display text and stays very readable for everything else.

- **Display / headings:** Montserrat, weights 800 and 900. H1 and the hero accent line use *italic 900*, as in the logo.
- **Body / UI:** Inter, weights 400, 500 and 600.
- Load only these weights, with `font-display: swap` and a system sans-serif fallback.

| Element | Mobile | Desktop | Style |
|---|---|---|---|
| H1 | 36px / 1.05 | 60px / 1.0 | Montserrat 900 italic, navy. The key words are yellow on navy or carry the swoosh. |
| H2 | 28px / 1.15 | 40px / 1.1 | Montserrat 800, navy, with a yellow swoosh under it |
| H3 (card title) | 18px | 20px | Montserrat 800 |
| Eyebrow | 13px, uppercase, +0.08em letter-spacing | same | Inter 600, gold-text on light, yellow on navy |
| Body | 16px / 1.6 | 17px / 1.6 | Inter 400 |
| Small / notes | 14px | 14px | Inter 400, muted |

Use uppercase only for H1 accent words and eyebrows, never for body text.

## 4. Spacing, shape and depth
- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 96 px
- Section padding: 56px on mobile, 96px on desktop. Content max width is 1120px.
- **Radius:** cards 20px, inputs 12px, buttons 14px (chunky, not pill), badges 999px.
- **Outline style (brand):** navy blocks may carry a 3px white inner outline, inset 6px, to echo the logo's sticker edge. Use it on the hero panel and the "How it works" panel only.
- **Shadow:** `0 8px 24px rgba(2, 27, 81, 0.10)`. Hover: `0 12px 32px rgba(2, 27, 81, 0.16)` with a 2px lift.

## 5. Layout (single page)
1. **Header:** white with a bottom border. The logo mark (small foam finger) and the "Un Petit Coup de Main" wordmark sit on the left, in navy Montserrat 800. Nav links are navy, and the "Réserver" button is yellow with navy text. On mobile, show only the mark, the wordmark and the button.
2. **Hero:** a full-width **navy** panel with the white inner outline.
   - Left: eyebrow (yellow), then the H1 in white with the key words in yellow ("près de chez vous !") and the swoosh underneath. Then the subheadline (white), the yellow primary button, the white-outline secondary button, and the brand line.
   - Right: the logo, large, sitting on the navy (on mobile it goes above the text). Use the logo **as provided**, without recolouring or cropping it.
   - Under the hero: a white icon row on navy (leaf · snowflake · home), split by thin vertical dividers in navy-200, echoing the bottom of the logo.
3. **Services:** white background. H2 with swoosh. There are three category blocks, each with a **navy round icon badge** (white line icon), the category title and the subtitle.
   - **Service card:** white with a border. Name (H3, navy), description (muted), optional note (small, gold-text with a small spark icon), a **price badge** (yellow pill, navy bold `3 $`), and a "Choisir ce service" link-button in blue-link.
   - Selected or hover state: yellow-soft background and a 2px navy border.
   - Grid: 1, 2 and 3 columns (≥640px, ≥1024px).
4. **How it works:** a navy panel with the white inner outline. Four steps, each with a **yellow number circle** (navy number) and a white title and text. The safety note follows in a yellow-soft box with navy text.
5. **Booking form:** ice background, with a white card (max 640px) and navy labels. The live price shows as a yellow badge. Primary submit button.
6. **Privacy:** small muted text on white.
7. **Footer:** navy background. Small logo mark, then the wordmark and brand line in white, then the secondary lines in navy-200. A thin yellow swoosh sits above the footer as the closing brand touch.

## 6. Components
- **Primary button:** yellow background, navy text in Montserrat 800 at 16px, 14px radius, 52px min height, 0 28px padding. Hover: yellow-600 plus a 1px lift. Focus: 3px navy outline with a 3px offset (on navy sections the outline is white).
- **Secondary button:** on light backgrounds, a transparent background with a 2px navy border and navy text. On navy, a 2px white border with white text.
- **Price badge:** yellow pill showing `{price} $`, navy Montserrat 800.
- **Icon badge:** a 48px navy circle with a white 2px-stroke line icon.
- **Swoosh:** an SVG brush-stroke underline in yellow, 6–8px thick and slightly tilted. One component, reused everywhere.
- **Input:** white background, 1px border, 48px height. Focus: 2px navy border with a soft ring. Error: border in the error colour plus a message.
- **Result panel:** success shows a check in a green circle with navy text; error shows an alert in the error colour. The panel sits on white with a matching left bar.

## 7. Icons
- Style: **white or navy line icons, 2px stroke, rounded caps**, matching the logo's icon row. Use one set only (Lucide).
- Map: Jardin → leaf / rake, Hiver → snowflake / shovel, Maison → home. Utility: check, alert, calendar, phone.
- Never use emoji, and never mix icon sets.

## 8. Logo usage
- **Primary logo:** the full foam-finger artwork, on white or on navy.
- **Clear space:** at least the width of the finger's tip on every side.
- **Minimum size:** 120px tall for the full logo. Below that, use the **wordmark only** ("Un Petit Coup de Main" in navy Montserrat 800). Do not shrink the finger until the text is unreadable.
- **Favicon / small mark:** a simplified finger silhouette in navy with a white outline, with no text and no skyline. It needs a vector version (see §11).
- **Don't:** recolour it, stretch it, rotate it, add effects or drop shadows, place it on yellow or busy backgrounds, or retype its text in another font.
- **File needs:** the current file is a JPEG on white. The site needs an **SVG or transparent PNG** version, and the build must not ship the JPEG with a white box around it.

## 9. Motion
Keep it minimal: card lift and button transitions at 150–200ms ease-out, and smooth anchor scrolling. Optionally, the swoosh can draw in once (≤400ms) when the hero loads. All of it turns off under `prefers-reduced-motion`.

## 10. Do not
- Use yellow text or icons on white or light backgrounds
- Bring back the v1 blue–purple gradient, or use any gradient on text
- Use more than one yellow CTA per screen
- Use dark mode, neon or glow effects, or stock photos of children or people
- Hardcode colours or sizes outside the tokens

## 11. Open brand decisions (confirm before build)
- [ ] **Language:** the logo line is English ("Little hand, big help") while the site copy is French. Options: keep the English line as a brand slogan on a French site, add a French logo version, or make the site bilingual.
- [ ] **Location:** the logo shows a maple leaf, a tower and mountains, which suggests a western Canadian city rather than Quebec. Confirm the city and province. It changes the privacy notes and the language choice.
- [ ] **Services in the logo icons:** the icon row shows **car washing** and **trash / recycling bins**, and neither is among the 13 catalogue services. Either add them to the catalogue (with César's prices) or use a logo version with leaf / snow / home icons only.
- [ ] **Business name:** the logo does not contain "Un Petit Coup de Main". Confirm that the name stays, and that the wordmark next to the logo is correct.
- [ ] **Vector files:** get an SVG or transparent PNG of the logo, plus a simple icon-only version for the favicon.
- [ ] **César's approval:** v1 used the blue–purple colours he chose. Confirm he is happy with navy and yellow.
