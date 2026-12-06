# Writing content for Wraparound

Content is data. Adding an activity, a module or a track never needs a change to `index.html`.

## To add an activity

1. Copy an existing activity of the same type from `content/modules/<module>/activities/`.
2. Give it a permanent `id` (lowercase, hyphens) and save it as `<id>.json`.
3. List the `id` in a unit in that module's `module.json`. Order lives there.
4. Run `node tools/build-catalog.mjs`, then `node tools/validate.mjs`, then `node tests/run.mjs`.

The full field list and a worked example of each type are in `PHASE0.md`, Section 2. Two fields were added in Phase 1: `checkedOn` (the date an activity's claims were logged in `docs/VERIFY.md`) and, in the case profile, each variable's `unit`.

## Rules the validator enforces

- **Numbers come from the case profile.** Write `{{pharmacyRevenue|usd}}`, never `$30,000,000`. A typed number of four or more digits, or any typed dollar amount, is an error. Formats: `usd`, `usd0k` ($9.3 million), `int`, `dec1`, `pct0`, `pct1`.
- **Calculations carry a formula and an answer.** The validator recomputes `expr` from the profile and fails if it disagrees with `expected`.
- **Every activity cites at least one source** from `content/sources.json`, with a `locator`.
- **Status.** `draft` → `checked` (claims logged in `docs/VERIFY.md`, needs `checkedOn`) → `verified` (owner approved, needs `lastVerified`). Only the owner sets `verified`.
- **Glossary terms** are written `[[term]]` and must exist in `content/glossary.json`.
- **No raw HTML.** Text accepts bold, italic, links and lists only.
- **Shape rules:** a concept has exactly 3 checks; a gap-check has exactly 5 questions and every option says what it shows; every wrong scenario choice has a guiding question and following the best choices must reach `end`.

## Terms

"Net pharmacy margin" and "340B savings" are different figures. Never write "340B margin." A test fails if an activity does.

## To add a module

Create `content/modules/<id>/module.json` and its activities. The `id`, `title` and `subject` must match the module's row in `content/curriculum.json`. Tracks already list all ten modules, so a new module appears as soon as the catalog is rebuilt.

## To add a track

Add `content/tracks/<id>.json`. For each module use `"all"`, `{ "only": [...] }` or `{ "except": [...] }`.
