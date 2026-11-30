# Agent Instructions: HandyHand

> Document 7 of 8. These instructions are kept identical in `CLAUDE.md`
> (Claude Code) and `AGENTS.md` (Codex). If you change one, change the other
> in the same commit.

## Project

This is a single-page website for a 12-year-old's neighbourhood
services business, run with a responsible adult. The site shows 13 services with
prices and sends booking requests to a responsible adult: by email first, by SMS
later. It is a static site on Netlify or custom server.

## Read before any work

- `docs/PROJECT_BRIEF.md`: scope and goals. It wins any conflict.
- `docs/CONTENT.md`: all copy, used word for word.
- `docs/SERVICE_CATALOG.md`: service data, the only source for names and
  prices.
- `docs/DESIGN_SPEC.md`: tokens, layout and components.
- `docs/TECH_SPEC.md`: stack and behaviour.
- `docs/PRIVACY_SAFETY.md`: hard rules.
- `docs/ACCEPTANCE_DEPLOY.md`: definition of done.

## Hard rules

- **Never expose the minor.** No last name, age, school, photo or address for
  César, anywhere.
- **Customer data goes only to the father.** Never display it, store it in
  the browser, log it to the console, or log it in functions.
- **No secrets in code, commits or chat.** Use environment variables only,
  and commit key names in `.env.example`.
- **No fabricated content.** No fake reviews, numbers or placeholder text,
  and no copy that isn't in `CONTENT.md`.
- **Single source of truth.** Services and prices come only from the catalog
  data. Never hardcode them in HTML.
- **Tokens only.** No hardcoded colours or font sizes outside the token
  definitions.
- **Never fail silently.** Every form path ends in a visible success or
  error state.
- **Stay in scope.** No payments, accounts, databases, frameworks, trackers
  or extra pages unless the brief is updated first.
- **No new dependencies** without saying why and getting approval.

## Working method

- Plan first. Before editing, state which files you will touch and why. Keep
  changes small and focused, one concern per commit.
- Verify against the current code, not against memory or earlier summaries.
- Browser verification is required for any visible change. Check 360px and
  1440px at minimum, plus 1920px for layout work. Passing tests alone does
  not mean the work is done.
- After a meaningful change, update the related doc in `docs/` if behaviour
  changed.
- Do not force-push. The human commits and pushes; agents do not push to
  main.
- If a doc is ambiguous or conflicts with another doc, stop and ask. Do not
  guess.

## Roles

- **Claude Code:** builds features and makes the main edits.
- **Codex:** reviews, audits against the docs and checklist, writes and runs
  checks, and makes small fixes.
- Do not let both agents edit the same files at the same time. Work on
  separate branches, and merge through the human.

## Definition of done

Every relevant item in `docs/ACCEPTANCE_DEPLOY.md` passes, it has been
checked in a real browser, and the docs are still accurate.
