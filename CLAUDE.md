# Wraparound: project briefing for Claude

**Wraparound** is a scenario-based course on FQHC finance and operations. Repo: `charge-the-line/wraparound`, served alongside Preconnect at `preconnect.org/wraparound/`.

Read this file first in every session. The full schemas and one worked example of every activity type are in `PHASE0.md`, Section 2. Where this file and `PHASE0.md` disagree, this file wins.

## Status

- **Phase 0: approved by the owner on December 6, 2026.**
- **Phase 1: approved and merged to `main` on December 6, 2026.** App version 0.1.0.
- **Phase 2a (Covenant, the Capital and Debt module): approved and merged to `main` on December 6, 2026.** App version 0.2.0. All ten activities were marked `verified` by the owner that day.
- **Phase 2c (Encounter, the Reimbursement module): approved and merged to `main` on December 6, 2026.** App version 0.3.0. All ten activities were marked `verified` by the owner that day, and its Kestrel Bay figures were approved.
- **Phase 2d (Step-Down, the Cost Reports module): approved and merged to `main` on December 6, 2026.** App version 0.4.0. All ten activities were marked `verified` by the owner that day, and its Kestrel Bay cost figures were approved.
- **Phase 2e (Margin & Mission, the Strategy module): approved and merged to `main` on December 6, 2026.** App version 0.5.0. All ten activities were marked `verified` by the owner that day, and its new-site and value-based figures and both capital-cost judgments were approved.
- **Phase 2f (Consumer Majority, the Governance module): approved and merged to `main` on December 6, 2026.** App version 0.6.0. All ten activities were marked `verified` by the owner that day, and its Kestrel Bay governance figures, including the wording of the gift letter, were approved.
- **Phase 2g (Covered Entity, the Compliance module): approved and merged to `main` on December 6, 2026.** App version 0.7.0. All ten activities were marked `verified` by the owner that day, and its Kestrel Bay compliance figures and judgment calls were approved.
- **Phase 2h (Scope of Project, the FQHC Foundations module): approved and merged to `main` on December 6, 2026.** App version 0.8.0. All ten activities were marked `verified` by the owner that day, and its Kestrel Bay foundations figures and invented details were approved.
- **Phase 2i (Drawdown, the Grants module): approved and merged to `main` on December 6, 2026.** App version 0.9.0. All ten activities were marked `verified` by the owner that day, and its Kestrel Bay grants figures, invented details and judgment calls were approved.
- **Phase 2j (Bench Strength, the CFO Leadership module): approved and merged to `main` on December 6, 2026.** App version 0.10.0. All ten activities were marked `verified` by the owner that day, and its Kestrel Bay finance team figures, invented details and six readings were approved.
- **Phase 2b and the rest of Phase 2 (tax-exempt post-issuance compliance, finishing 340B and Covenant to 20, Michigan rules, Reimbursement, the light theme): not started. Do not start any of it until the owner says so.**
- What exists: the app shell, ten modules of 10 activities each (Scope of Project, Encounter, The Spread, Drawdown, Step-Down, Covered Entity, Covenant, Consumer Majority, Margin & Mission and Bench Strength), the validator, the tests, and `docs/VERIFY.md`.
- All 100 activities were marked `verified` by the owner on December 6, 2026, after spot-checks. `docs/VERIFY.md` lists every claim and, at the end, what is still not confirmed.
- **Audit of December 10, 2026 (app version 0.10.2):** five corrections, logged in `docs/VERIFY.md` under "Audit of December 10, 2026". Four activities are `checked`, not `verified`, until the owner approves them: `the-salary-limit`, `the-encounter`, `cost-and-rate` and `discount-or-rebate`.
- A second source pass on December 6, 2026 re-read every claim in official sources, added the rebate pilot activity and the Genesis ruling, and logged Michigan research for Phase 2.

Update this section at the end of every phase.

## How to work in this repo

- Each phase ends with a stop for the owner's review. Do not begin the next phase without a go-ahead.
- Work on a branch. Merge to `main` only after the owner approves; `main` is what GitHub Pages will publish.
- Refer to the person this is built for as "the owner." Never write the owner's name, job title, employer or career plans in any file or commit message. The repo is public.
- Before every commit run `node tools/build-catalog.mjs`, `node tools/validate.mjs` and `node tests/run.mjs`. All three must pass.
- On every release bump `APP_VERSION` in `index.html` and `CACHE` in `sw.js` together, or phones keep the old version.
- Small commits with clear messages.

## Non-negotiables

1. **No real health center data.** No data, names or figures from any real health center, and no PHI, anywhere. All numbers come from the fictional case health center below.
2. **Every factual claim has a source.** Each activity cites primary sources (statute, CFR, HRSA Compliance Manual, CMS manual, state Medicaid provider manual) with a pinpoint, and carries a `lastVerified` date.
3. **Content is data, not code.** Modules, activities and tracks live in JSON files. Adding a module or a role track must never require changing app code.
4. **Mobile-first.** Must work well on a phone, like Preconnect.
5. **Formatting standard.** Commas in all numbers ($1,250,000, 210,000 visits), consistent dollar and percentage formats. Numbers are stored raw in JSON and formatted by the app.
6. **Nothing is "verified" until the owner approves it** (see Content accuracy workflow).

## Purpose and audience

A college-level, scenario-based course built on the Preconnect model: modules, activities and practice that build judgment, not just recall.

- **v1 audience:** the owner
- **Later audiences:** role-based tracks (Finance Manager, Controller, Grants, Revenue Cycle, Board Finance Committee), shareable with other people and other health centers

## Architecture

Static site on GitHub Pages. No backend, no accounts, no build step, no framework: one `index.html` and plain JavaScript, as every Preconnect module does. Content is loaded from `/content` at runtime.

```
/index.html                 app shell: all views and the six activity players
/wa-lib.js                  shared logic with no DOM: formatting, formulas, tokens, answers, review spacing (used by the app, the validator and the tests)
/preconnect-core.js         shared Preconnect core, copied byte-for-byte (see Design system)
/sw.js                      offline helper; cache prefix "wraparound-v"
/manifest.json              start_url, scope and id all "./"
/icon-192.png  /icon-512.png
/fonts/                     Atkinson Hyperlegible, Saira Condensed (self-hosted)

/content
  catalog.json              GENERATED index of modules and tracks (never hand-edited)
  curriculum.json           the ten modules: id, subject, display name
  sources.json              every primary source, shared by all modules
  glossary.json             shared terms
  /case-fqhc
    profile.json            Kestrel Bay: the only place case numbers live
  /modules
    /340b
      module.json
      /activities
        <activity-id>.json
  /tracks
    cfo.json

/tools                      dev-only Node scripts: validate.mjs, build-catalog.mjs
/tests                      run.mjs
/docs                       CONTENT-GUIDE.md, VERIFY.md
CLAUDE.md  PHASE0.md  CHANGELOG.md  README.md
```

### Content rules

- **IDs** are lowercase with hyphens and permanent once published. Activity file names carry no order number; order lives in `module.json`.
- **Case numbers are never typed into an activity.** Text uses tokens (`{{pharmacyRevenue|usd}}`) that name a variable in the case profile. A `calc` step stores both its formula and its expected answer, and the validator recomputes every answer from the profile.
- **Every activity** has the same envelope (`schema`, `id`, `type`, `title`, `summary`, `minutes`, `difficulty`, `objectives`, `jurisdiction`, `sources`, `status`, `lastVerified`, optional `watch`) and a type-specific `body`.
- **A module's "Last verified" date** is the oldest date among its activities, computed, never typed.
- **Tracks** list modules in order and, for each, `"all"`, `{ "only": [...] }` or `{ "except": [...] }`.
- **Prerequisites are advisory** (`bestAfter`) and never lock a module.
- **Text fields** accept a small Markdown subset (bold, italic, lists, links). No raw HTML. Glossary terms are written `[[term]]`.
- **Formal JSON Schema files were not written.** The rules live in `tools/validate.mjs`, which checks structure, references, formulas and typed numbers. `PHASE0.md` Section 2 remains the description of each shape, with two additions: `checkedOn` on activities and `unit` on case variables.

### Activity types

| Type | What it does | Per module |
|---|---|---|
| `concept` | One central idea, an everyday example, the same idea with Kestrel Bay's numbers, 3 check questions. A concept or a calc may carry a dated `body.status` card | 4 |
| `calc` | Calculation drill from the case profile, with a worked answer for each step | 5 |
| `scenario` | Decision nodes; a wrong choice gets a guiding question first, the answer is revealed after 2 wrong attempts; choices can branch | 5 |
| `gap-check` | 5 deceptively simple questions; every option says what choosing it shows about the learner's thinking | 2 |
| `teach-back` | Explain it to a named board member; self-check list, model answer, tutor prompt | 3 |
| `capstone` | Multi-part deliverable (calc, written and checklist parts) with a rubric | 1 |

Target: 20 activities per module, in 3 or 4 units.

- **Review spacing:** finished `calc`, `scenario` and `gap-check` activities come back for review after 1, 3, 7, 14 and 30 days, using Preconnect's spacing.
- **Teach-back and capstone hand off to Claude by clipboard only.** The copy button puts the tutor prompt and the learner's text on the clipboard. Next to it is a plain link to claude.ai with no prompt text in the address. The app itself makes no AI calls.
- **Typed answers** carry a standing line: use Kestrel Bay's numbers only, never real health center data. Typed text is never sent to statistics, and export asks before including it.

### Progress

localStorage, one key (`wraparound`), with export and import to a JSON file. Accounts only later, and only if sharing requires them.

## Design system and placement

- **Look:** Preconnect's design system ("Station": tokens `--bg --deck --deck2 --line --ink --soft --acc`, Atkinson Hyperlegible and Saira Condensed, 4 px accent bar on cards, 48 px buttons, 15 px text floor) with a **rose accent, `#ff7ab4`** (approved by the owner on December 6, 2026). Contrast: 8.11 to 1 on `--bg`, 7.44 on `--deck`, 6.77 on `--deck2`. Text on a rose button is dark (`#0a0c0f`, 8.11 to 1); white on rose fails at 2.42.
- **Light reading theme:** Phase 2, not Phase 1.
- **Shared core: copied unchanged (checked December 6, 2026).** With a Drill Night session active and sound on, Wraparound showed no Drill Night bar, no fire-service text and no extra controls; the core only adds its styles and one hidden settings button. Wraparound uses its settings sheet, look CSS, sound and vibration cues, score count-up and new-version notice. Review spacing is Wraparound's own code in `wa-lib.js` with Preconnect's intervals (1, 3, 7, 14, 30 days; pass mark 70). The file must stay byte-for-byte identical to Preconnect's (`.gitattributes` stops Git changing its line endings; a test checks its hash). When Preconnect's core changes, copy the new file here too.
- **Identity:** its own "WRAPAROUND" wordmark, footer, icon and manifest. No "◂ PRECONNECT" back link while unlisted.
- **Visibility until Phase 4:** not listed on the Preconnect home page, `<meta name="robots" content="noindex">`, statistics off.
- **Shared-domain rules (from Preconnect):** no `CNAME` file in this repo; all links relative; never write the host; the service worker deletes only caches starting `wraparound-v`; not added to the hub's backup key list.
- **Footer:** Kestrel Bay is fictional; this is education, not legal, accounting or compliance advice; not affiliated with HRSA, CMS or any health center.

## Case FQHC: Kestrel Bay Community Health Centers (fictional)

**Kestrel Bay Community Health Centers (KBCHC)** is a fictional mid-size health center headquartered in the fictional city of Port Ellis, Michigan. Every calculation and scenario uses it. The app labels it fictional on first use and in the footer. It must never be described with details that match a real health center. All figures are synthetic and were approved by the owner on December 6, 2026.

| Figure | Amount |
|---|---|
| Fiscal year | October to September |
| Total revenue | $87,500,000 |
| Operating expenses | $85,000,000 (including $3,000,000 depreciation) |
| Operating margin | $2,500,000 |
| Unrestricted cash | $14,000,000 (62 days cash on hand) |
| Annual visits | 210,000 |
| Patients | 60,000 |
| Payer mix (patients by primary insurance, UDS Table 4) | Medicaid 50%, Medicare 18%, commercial 20%, self-pay 12% |
| Sites | 15 separate locations: 8 medical, 3 dental, 4 school-based |
| Pharmacy revenue | $30,000,000: $18,000,000 in-house, $12,000,000 through 3 contract pharmacies |
| Drug cost at 340B prices | $13,500,000 ($8,100,000 in-house, $5,400,000 contract) |
| Drug cost at non-340B prices | $21,000,000 ($12,600,000 in-house, $8,400,000 contract) |
| Pharmacy operating costs and fees | $7,200,000 ($4,200,000 in-house operations, $2,400,000 contract pharmacy fees, $600,000 administrator fees) |
| **Net pharmacy margin** | **$9,300,000** |
| **340B savings** | **$7,500,000** |
| Debt today | Tax-exempt bond, $12,000,000 outstanding at 4.0% ($480,000 interest, $600,000 principal a year); line of credit, $2,000,000 drawn of $5,000,000 at 6.5% ($130,000 interest). Interest expense $610,000, inside operating expenses. Debt service $1,210,000; coverage 5.05x |
| Proposed bond (approved December 6, 2026) | $28,000,000 at 5.0% over 30 years, $1,821,440 a year. Pays off the old bond and the line, buys ($6,500,000) and renovates ($6,000,000) a building, funds a $1,000,000 reserve and $500,000 of issuance costs. New depreciation $460,000. New site: first year $2,000,000 revenue against $2,900,000 cost; established, $4,500,000 against $4,000,000 |
| Proposed covenants (approved December 6, 2026). Days cash counts unrestricted cash only and explicitly excludes the trustee-held reserve fund | Coverage has two tiers: below 1.25x an independent consultant must be hired (consultant call-in); below 1.10x is an event of default. Days cash on hand at least 45. First year: coverage 2.86x, with $2,933,200 of room before the consultant threshold and $3,206,416 before default; 59.6 days cash with $3,435,479 of headroom. A $3,000,000 fall in net pharmacy margin takes coverage to 1.21x: a call-in, not a default. Income available for debt service is operating margin plus depreciation plus interest, leaving out unrealized investment gains and losses and one-time items |

**Net pharmacy margin and 340B savings are different figures and are never used interchangeably.** Net pharmacy margin is pharmacy revenue minus drug cost, operations and fees. 340B savings is the non-340B price minus the 340B price of the same drugs. The course teaches the difference. Two setups the owner wants kept: about 60 days cash, and an organization that loses money without its pharmacy ($2,500,000 − $9,300,000 = −$6,800,000).

Simplification: all pharmacy revenue is treated as coming from 340B-eligible prescriptions, and contract pharmacy revenue is shown gross with fees as a separate expense.

**Reimbursement figures (approved December 6, 2026):** visits by payer are Medicaid 108,000, Medicare 48,600, commercial 33,600, self-pay 19,800 (patients times 3.60, 4.50, 2.80 and 2.75 visits each). Medicare rate $210 per encounter; Medicaid rate $190, with 80% of Medicaid visits in managed care, plans paying $130 and the state's supplemental (wraparound) payment $60; commercial average $185; self-pay full fee $220, sliding fee discounts $2,860,000, collections $1,058,000. Revenue by payer: Medicaid $20,520,000 (plans $11,232,000, wraparound $5,184,000, fee-for-service $4,104,000), Medicare $10,206,000, commercial $6,216,000, self-pay $1,058,000, totaling the existing $38,000,000. These are invented and are not Michigan's rates. **Keep Kestrel Bay's Medicaid rates generic. In Phase 3, match Michigan's mechanics but never its rates.** Medicare revenue counts all coinsurance as collected, which is a labeled simplification; Medicare bad debt is on the watch list for Step-Down. The simple cost per visit the course starts from (the owner's "Gap Finder Question 1") is total operating expenses divided by total visits, $404.76.

**Cost figures (approved December 6, 2026):** visits by service line are medical 150,000, dental 36,000, behavioral health 24,000. Direct costs: medical $30,000,000, dental $7,200,000, behavioral health $4,200,000, pharmacy $20,700,000, enabling services $3,400,000, non-reimbursable $1,000,000. Overhead: facility $6,500,000 (spread by square feet), information technology $3,000,000 (by users), administration and general $9,000,000 (by accumulated cost), closed in that order. Fully loaded cost per visit: medical $265.86, dental $268.09, behavioral health $234.44. Medicare coinsurance of $2,041,200: $1,224,720 paid by second payers, $204,120 discounted through the sliding fee, $372,360 collected, $240,000 uncollected, of which $200,000 has a documented collection effort. Of the sliding fee discounts, $120,000 went to patients with a documented Medicare indigence determination (income and assets), so allowable bad debt is $320,000, reimbursed at 65%, or $208,000. A sliding fee application alone (income and family size) is not Medicare's indigence determination. Administration by accumulated cost loads $2,819,563 onto the pharmacy; with drug costs ($13,500,000) out of the base it is $1,262,956, and cost per visit becomes medical $272.66, dental $274.95, behavioral health $240.44. The choice of base is labeled an accounting judgment (`((judgment))`). **Medicare's health center cost report form (CMS-224-14) does not use a step-down; it uses a single overhead ratio. The step-down is taught as the regulation's method and Kestrel Bay's internal one.**

**New site and value-based figures (approved December 6, 2026):** the established site has 26,685 visits a year: Medicaid 17,280, Medicare 2,520, commercial 2,430, self-pay 4,455. At the existing rates (self-pay at the existing $53.43 collected per visit) that is exactly the existing $4,500,000. Visits build 11,860, 17,790, 23,720, then 26,685; revenue $2,000,000, $3,000,000, $4,000,000, then $4,500,000; operating cost $2,900,000, $3,400,000, $3,700,000, then $4,000,000. Operating result −$900,000, −$400,000, $300,000, $500,000, $500,000: the site covers its running costs from year 3 and earns back its early losses by the end of year 5. **The site is charged only for its own building:** the existing $460,000 of depreciation plus interest on the building's share of the bond ($12,500,000 of purchase and renovation plus a pro rata 47.2% of the reserve fund and issuance costs, $13,207,547 at 5.0%, or $660,377), $1,120,377 a year, held level as a labeled simplification. The other $129,623 of added interest comes from refinancing the existing debt; it is shown separately, labeled an accounting judgment, and is not the site's cost. On visit revenue alone the established site is $620,377 short. **The site pays for the building only with the pharmacy counted:** at Kestrel Bay's existing net pharmacy margin per visit ($44.29) the established site adds $1,181,764, giving $230,080 in year 3 (the all-in break-even year) and $561,387 once established. At 50% of that pharmacy margin the established site is at −$29,495 and at 0% −$620,377; it needs 52.5%. Covenant's coverage test leaves that pharmacy margin out. Holding the building closed for a year costs $300,000; coverage would then be 3.19x against 2.86x. Value-based examples: shared savings on 9,000 beneficiaries, benchmark $11,000, actual $10,560, 50% sharing, 40% to Kestrel Bay, or $792,000; capitation of $36 per member per month for 12,000 members, with a 10% fall in visits.

**Governance figures (approved December 6, 2026):** the board has 15 voting members, 9 patients and 6 non-patients, 2 of whom earn more than 10 percent of their income from health care; 3 members have a finance background. Committees: executive 5, finance 5, audit 3. The board has designated $6,000,000 of the existing $14,000,000 of unrestricted cash as an operating reserve; the reserve policy's target is 30 days of cash operating expenses ($6,739,726, so the reserve is $739,726 short), release is by the full board, and a draw is restored within 24 months. **Kestrel Bay's loan agreement counts board-designated cash in days cash, so Covenant's figures (62.3 days today, 59.6 days and $3,435,479 of room after the bond) do not change;** if a lender excluded designated cash the figure would be 34.1 days. Donor-restricted cash of $900,000 (a foundation gift "to buy dental equipment for Kestrel Bay's school-based sites"; the terms are invented, labeled so, and approved) is outside the $14,000,000 and outside days cash; in the $400,000 scenario the equipment is for a dental clinic, so the gift cannot pay for it without the donor's consent. Delegation of authority: CFO $50,000 budgeted; chief executive $250,000 budgeted and $100,000 unbudgeted; anything larger and any use of the reserve goes to the full board. Of the $8,000,000 of other grants and contracts, $3,500,000 is federal, so federal awards expended are $13,000,000. The scenario request is $400,000 (57.9 days and $3,035,479 of room if spent); the audit example has $38,000 of questioned costs.

**Compliance figures (approved December 6, 2026):** about 40 nurse-only appointments a month were billed to Medicare as encounters for 28 months, 1,120 claims; Medicare paid 80% of the existing $210 rate, $168 a claim, so the overpayment is $188,160, with $47,040 of coinsurance billed on the same claims (whatever part was collected must be refunded promptly under 42 CFR § 405.2434(d); that no coinsurance was due on a nurse-only appointment is the course's reading). The audit sample was 60 claims with 9 errors, and the investigation took 75 days of the 180 the rule allows. A 96-month pattern would leave $483,840 inside the 6-year lookback. The penalty illustration is $16,589,440 and is labeled an illustration. The breach: an outsider in a billing employee's mailbox for 19 days, reported to the help desk 6 days before the access was confirmed, a 21-day risk assessment, 2,180 residents of the home state and 70 and 50 in two neighboring states (2,300 people, 33 days left, media notice in the home state only); a small breach of 14 records discovered on day 250, reported to the Secretary 175 days later. Screening: 640 people and 420 vendors a month (12,720 checks a year); an excluded clerk placed by a staffing agency for 14 months at $4,800 a month ($67,200), federal share 80.9%, single damages $54,337, settlement estimate $81,505, assessment ceiling $201,600. **The nurse-visit example is Medicare only: the Medicaid visit definition is state law and is on the Phase 3 list. The breach activity never names the home state.**

**Foundations figures (approved December 6, 2026):** the service area is 11 ZIP codes on Form 5B with 250,000 residents, 90,000 of them at or below 200 percent of the poverty guidelines. Of the existing 60,000 patients, 51,000 live in it (85.0%, above HRSA's 75 percent measure) and 37,800 of those are low-income, so Kestrel Bay reaches 20.4% of residents and 42.0% of low-income residents; 52,200 low-income residents are not patients, and reaching half of them would add 91,350 visits. Patients by service category: medical 52,000, dental 14,400, behavioral health 6,000, which sum to 72,400 because a person is counted once in each category. The grant is 10.9% of revenue, $158.33 a patient, and without it Kestrel Bay loses $7,000,000. Kestrel Bay's grant is under Section 330(e); its Form 5A has no optometry. **The UDS is a calendar-year report and Kestrel Bay's fiscal year is October to September; the course uses one set of figures for both and says so. The penetration figures are labeled `((typical))` planning measures, not requirements.** **Forms 5A and 5B are taught as the current scope forms. Form 5C is described as still posted by HRSA but absent from the August 2026 scope manual, never as a current requirement;** it is on the module's watch list.

**Grants figures (approved December 6, 2026):** the existing $8,000,000 of other grants and contracts is five awards: a Ryan White HIV/AIDS Program Part C award direct from HRSA, $1,500,000; a school-based health award of federal funds passed through the state, $2,000,000; state awards, $2,000,000; local government awards and contracts, $1,000,000; foundation grants, $1,500,000. The two federal awards are the existing $3,500,000, so federal awards expended stay $13,000,000. **Kestrel Bay has no negotiated indirect cost rate and uses the de minimis rate, 15 percent of modified total direct costs.** The Ryan White budget is direct costs of $1,380,000 (salaries and fringe $890,000 including $30,000 of administrative salaries, supplies $85,000, travel $15,000, contracted laboratory services $60,000, a $200,000 subaward to an outreach partner, one $50,000 item of equipment, $80,000 of rent) plus $120,000 of indirect costs. Its base is $1,100,000, so the rate would allow $165,000; the statute's 10 percent administrative cap ($150,000, less the $30,000 charged directly) allows $120,000, and $45,000 goes unrecovered. A 22 percent negotiated rate is shown only as a labeled illustration ($242,000). The school-based budget is direct costs of $1,760,000 on a base of $1,600,000 plus $240,000 of indirect costs. Capitalization level $5,000, which makes a $7,500 sterilizer equipment despite the federal $10,000 line. Cash example: draws made 10 days early hold $356,164 of federal cash and earn $10,685 at 3.0%, of which $10,185 is returned; reimbursement with a 30-day wait would tie up $1,068,493, or 4.8 days cash on hand (62.3 to 57.6). The HIV program has 450 clients, 360 with coverage, and $420,000 of program income. A shared program manager costing $120,000 is budgeted 50/30/20 and recorded 45/30/25 across the school-based award, a state award and the health center project. Wrong-award example: $12,000 a month for 7 months ($84,000) charged to Ryan White for a clinician working at the school-based sites, with $50,000 of budget left on the right award and $34,000 paid from Kestrel Bay's own funds. **HHS's grants regulation is 2 CFR part 300, adopting 2 CFR part 200, in full from October 1, 2025; never cite 45 CFR part 75 as current. HRSA awards use the additive method for program income (HRSA's general terms). Two treatments are labeled `((judgment))` and were approved by the owner: counting the whole indirect charge against the Ryan White cap, and keeping clinical salaries in the base despite the definition's exclusion of "charges for patient care." Contracted laboratory services ($60,000) are named as the item most likely to be such charges; leaving them out lowers the base to $1,040,000 and the cap still binds. No formal disclosure is owed for an innocent, corrected charging error, because 2 CFR § 200.113 reaches only credible evidence of fraud, conflict of interest, bribery, gratuity or False Claims Act violations; the learner is still told to correct affected financial reports and check the award terms.**

**Finance team figures (approved December 6, 2026):** the finance department has 29 people. The CFO ($240,000) reports to the chief executive ($330,000 salary, $45,000 other compensation). Reporting to the CFO: the controller ($145,000, 11 years in the job), the revenue cycle director ($135,000) and financial planning and analysis (2 people, $190,000). Reporting to the controller: accounting (4 people, 2 general ledger and 2 accounts payable, $280,000), grants accounting (2, $170,000) and payroll (2, $130,000). Reporting to the revenue cycle director: 16 people, $880,000. Salaries total $2,170,000; with fringe benefits at 25% and other costs of $487,500 (including a $180,000 audit fee) the department costs $3,200,000, 3.8% of operating expenses and inside the existing $9,000,000 administration cost. **The key-person risk is the controller:** of 40 year-end tasks, 12 have only ever been done by the controller and 7 of those have no written procedure. Payroll, with 2 people, relies on a stand-in control (human resources enters new employees and pay rates; the controller reviews every change). Salary limit examples: 50% of the chief executive's salary and 40% of the CFO's are budgeted to the Section 330 grant, and a half-time psychiatrist is paid $130,000; at the Executive Level II rate of $228,000 (HRSA's table, January to September 2026) $51,000, $4,800 and $16,000 move off the grant, $71,800 in all. Pay examples: a survey of 14 health centers with total compensation from $280,000 to $410,000 and a median of $350,000; a 12% raise takes the chief executive to $414,600, $4,600 above the range; the tax illustration uses a $40,000 excess benefit and is labeled an illustration. Capacity examples: 36,000 invoices a year at $4.86 each; software at $60,000 said to save 40% of handling time leaves 1.2 people needed and $10,000 saved on paper. Forecast scenario: the existing $3,000,000 fall in net pharmacy margin gives coverage of 1.21x; the softened case of $1,500,000 gives 2.04x. **The salary limit is a federal rate that changes each January; it is held as an activity value, shown with an "As of" card, and is on the watch list with `nextCheck: 2027-01-15`. The 2024 Yellow Book revision applies to fiscal years beginning on or after December 15, 2025; Kestrel Bay's fiscal year 2026 audit falls under the 2018 revision, the controller scenario says so, and the passages quoted read the same in both. Six conclusions are the course's readings, approved by the owner and labeled so on screen, among them that a change of CFO or controller needs HRSA's prior approval only if the notice of award names the position, and that patient service revenue counts as funds that are not HHS award funds. The second rests on HRSA's bulletin 2026-01E ("recipients may pay the excess from non-federal funds") and on the SF-424A instructions in HRSA's Service Area Competition notice, which count program income in the non-federal share; no source says it in terms, so the label stays.**

New figures for later modules are added to `profile.json` and need the owner's approval before use.

## Curriculum map

Every module gets a display name, and the plain subject always shows beside it.

| # | Subject | ID | Display name |
|---|---|---|---|
| 1 | FQHC Foundations (Section 330, scope, UDS, Compliance Manual) | `fqhc-foundations` | Scope of Project |
| 2 | Reimbursement (Medicare and Medicaid PPS, MI wraparound, managed care, sliding fee) | `reimbursement` | Encounter |
| 3 | 340B Drug Pricing Program | `340b` | The Spread |
| 4 | Grants (Uniform Guidance, Single Audit, Ryan White, school-based, braided funding) | `grants` | Drawdown |
| 5 | Cost Reports | `cost-reports` | Step-Down |
| 6 | Compliance (HIPAA, FTCA, Anti-Kickback/Stark, program integrity) | `compliance` | Covered Entity |
| 7 | Capital and Debt (bonds, covenants, days cash, capital planning) | `capital-debt` | Covenant |
| 8 | Governance (consumer-majority board, finance committee, delegation of authority) | `governance` | Consumer Majority |
| 9 | Strategy (site economics, value-based contracts, forecasting) | `strategy` | Margin & Mission |
| 10 | CFO Leadership (org design, external relationships, team development) | `cfo-leadership` | Bench Strength |

## Content accuracy workflow

1. Draft the activity with sources attached. Status `draft`.
2. Claude opens each cited primary source and logs every claim in `docs/VERIFY.md`: claim, source, section, date. Status `checked`.
3. The owner reviews the log and marks the activity `verified`. Only then is `lastVerified` set.
4. Flag anything Michigan-specific with `jurisdiction: MI`.

**Contract terms are not law.** In any module about debt, most covenant terms come from loan agreements. Set `requireBasis: true` in `module.json`, give every activity a `basis` (`rule`, `market-practice` or `mixed`), and put `((practice))` in front of any statement of market practice; the app shows it as a "Typical market practice" label and the validator refuses an unlabeled one. For what payers and states usually do, use `((typical))`, shown as "Typical practice". For a choice between acceptable accounting methods, use `((judgment))`, shown as "Accounting judgment". A module can set `basisNotes` in `module.json` to word the note shown under "Sources and status". Only statutes, regulations and agency statements are written as rules. List the market-practice statements separately in `docs/VERIFY.md`.

Source rules: read statutes, regulations and notices on official sites (govinfo.gov, ecfr.gov, federalregister.gov, hrsa.gov), not on Cornell or in summaries, and record each source's "current through" date in `docs/VERIFY.md`. hrsa.gov blocks automated fetching but opens in a browser. A fast-moving topic gets a dated `body.status` block (`asOf`, `text`), shown as a card headed "As of [date]", and its watch item may carry `nextCheck`.
5. Items on a module's `regulatoryWatch` list are rechecked at least quarterly.
6. The app shows "Last verified: [date]" on every module.

The examples in `PHASE0.md` were written from memory and one of their citations was wrong (the patient definition is 61 Fed. Reg. 55156, not 43549). The files under `content/` are the corrected versions; trust them over `PHASE0.md`.

## Phases

- **Phase 0 (done):** brief reviewed, schemas and folder structure confirmed, questions answered.
- **Phase 1:** core check (see Design system); app shell (home, module list, module page, activity player for all 6 types, progress, export and import); validation tools; the 340B module as the pilot with about 10 activities. Pilot activities are federal only, with one on state Medicaid carve-in versus carve-out in general terms.
- **Phase 2a (done):** Capital and Debt ("Covenant"), first 10 activities, federal only.
- **Phase 2c (done):** Reimbursement ("Encounter"), first 10 activities, federal only. Michigan's Medicaid payment rules are held for Phase 3; what to read is listed in `docs/VERIFY.md` under "Phase 3 – Michigan".
- **Phase 2d (done):** Cost Reports ("Step-Down"), first 10 activities, federal only.
- **Phase 2e (done):** Strategy ("Margin & Mission"), first 10 activities, federal only.
- **Phase 2f (done):** Governance ("Consumer Majority"), first 10 activities, federal only.
- **Phase 2g (done):** Compliance ("Covered Entity"), first 10 activities, federal only. State privacy law, Medicaid program integrity and the Medicaid visit definition are listed in `docs/VERIFY.md` under "Phase 3 – Michigan (added in Phase 2g)".
- **Phase 2h (done):** FQHC Foundations ("Scope of Project"), first 10 activities, federal only. The state's change in scope of services, Medicaid site enrollment and school-based funding are listed in `docs/VERIFY.md` under "Phase 3 – Michigan (added in Phase 2h)".
- **Phase 2i (done):** Grants ("Drawdown"), first 10 activities, federal only. State grant rules, federal funds passed through the state and school-based health funding are listed in `docs/VERIFY.md` under "Phase 3 – Michigan (added in Phase 2i)".
- **Phase 2j (done):** CFO Leadership ("Bench Strength"), first 10 activities, federal only. State nonprofit law on setting officer pay, state oversight of charities, state audit rules and state whistleblower law are listed in `docs/VERIFY.md` under "Phase 3 – Michigan (added in Phase 2j)".
- **Phase 2b:** tax-exempt post-issuance compliance (private business use, arbitrage) for Covenant. It is on that module's watch list as not yet covered.
- **Rest of Phase 2:** finish 340B and Covenant to 20 activities each, including Michigan-specific rules after verification; light reading theme; Reimbursement. No fixed date.
- **Phase 3:** remaining modules; first role track beyond CFO.
- **Phase 4:** sharing: invite testers, feedback page, decide on listing, statistics and accounts.

## Out of scope for v1

- Any real health center data or PHI
- AI calls inside the app
- Accounts, payments, certificates

## Open items

1. Every module now has a display name.
2. Recheck the `regulatoryWatch` items (in The Spread: rebate models, patient definition, contract pharmacy restrictions; in Covenant: HRSA's federal interest guidance, and post-issuance compliance, which is not yet written; in Step-Down: the cost report form, UDS Table 8A, and Medicare bad debt for dual eligibles, which is not yet written and is planned for that module's expansion to 20 activities; in Margin & Mission: HRSA's scope guidance and Medicaid value-based payment; in Bench Strength: the salary rate limit and the appropriations law that carries it, due for a check on January 15, 2027, the Yellow Book, 2 CFR 200.303 and the Green Book, the Form 990 instructions, and Compliance Manual Chapters 11 and 19; in Drawdown: HHS's interim final rule adopting 2 CFR part 200, the HHS Grants Policy Statement and HRSA's general terms and conditions, which HRSA reissues several times a year, the meaning of "charges for patient care" in the indirect cost base, the Payment Management System's instructions, and HRSA's Ryan White policy notices; in Scope of Project: HRSA's scope manual and Forms 5A and 5B, whether Form 5C is retired or taken up by the manual, the Compliance Manual's oversight chapter and the Site Visit Protocol, and the UDS Manual's definitions; in Covered Entity: the overpayment rule, the yearly penalty tables, the HIPAA rules, whose November 19, 2026 amendment takes effect January 19, 2027 and does not change the module, the Medicare visit definition and manual chapter after January 1, 2027, and HRSA's FTCA materials) at least quarterly. The rebate pilot starts January 1, 2027 and is in litigation; its watch item has `nextCheck: 2027-01-02`, and from that date the app shows "Recheck overdue" until `lastChecked`, `nextCheck` and the activity's `body.status` are updated.
3. HRSA's guidance does not say how long the federal interest lasts or whether HRSA will subordinate to a lender, and the $500,000 notice threshold was read only for one capital program. HRSA and court PDFs cannot be fetched automatically; opening one in the browser pane gives the owner a save dialog, and the file can then be read from Downloads. HRSA's PDFs can also be read without saving: with a bphc.hrsa.gov page open in the browser pane, the PDF's text can be extracted in the page (word spacing is lost, so re-space quotations by hand and say so in `docs/VERIFY.md`).
4. Phase 2 Michigan work starts from the research log in `docs/VERIFY.md`: no manufacturer-facing contract pharmacy law had been enacted as of December 6, 2026.

## Recommended models

| Work | Model | Why |
|---|---|---|
| Architecture and schema changes | **Opus 5.5** | Structure decisions are hard to change later |
| Module content drafting and source checks | **Fable 5.2** | Regulatory accuracy matters most here |
| UI build and polish | **Sonnet 5.5** | Fast iteration on well-defined front-end work |
