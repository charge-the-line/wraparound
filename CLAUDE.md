# Phase 0 Brief: Wraparound

**Wraparound** is a scenario-based FQHC finance course. Repo: `charge-the-line/wraparound`, served alongside Preconnect at `preconnect.org/wraparound/`.

## Recommended models

| Phase | Model | Why |
|---|---|---|
| Phase 0 review and architecture | **Opus 5.5** | Schema and structure decisions are hard to change later |
| Module content drafting | **Fable 5.2** | Regulatory accuracy matters most here |
| UI build and polish | **Sonnet 5.5** | Fast iteration on well-defined front-end work |

## 1. Purpose

A college-level, scenario-based course on FQHC finance and operations, built on the Preconnect model: modules, activities and practice that build judgment, not just recall.

- **v1 audience:** the owner
- **Later audiences:** role-based tracks (Finance Manager, Controller, Grants, Revenue Cycle, Board Finance Committee), shareable with other people and other health centers

## 2. Non-negotiables

1. **No real health center data.** No data, names or figures from any real health center, and no PHI, anywhere. All numbers come from a fictional case health center (Section 6).
2. **Every factual claim has a source.** Each lesson lists primary sources (statute, CFR, HRSA Compliance Manual, CMS manual, Michigan Medicaid Provider Manual) and a `lastVerified` date.
3. **Content is data, not code.** Modules, activities and tracks live in JSON and Markdown files. Adding a module or a role track must never require changing app code.
4. **Mobile-first.** Must work well on a phone, like Preconnect.
5. **Formatting standard.** Commas in all numbers ($1,250,000, 270,000 visits), consistent dollar and percentage formats.

## 3. Architecture

Same pattern as Preconnect: static site on GitHub Pages, no backend in v1.

```
/content
  /modules
    /340b
      module.json        # metadata, objectives, sources, lastVerified
      /activities
        01-the-spread.json
        02-payer-effect.json
        ...
  /tracks
    cfo.json             # ordered list of module IDs for this role
    finance-manager.json # later
  /case-fqhc
    profile.json         # fictional health center financials
index.html               # app shell: one file, plain JavaScript, no build step (reads /content at runtime)
CLAUDE.md                # handoff briefing for future sessions
```

### module.json (draft schema)

```json
{
  "id": "340b",
  "title": "340B Drug Pricing Program",
  "version": "1.0.0",
  "lastVerified": "2026-12-06",
  "jurisdiction": ["federal", "MI"],
  "objectives": ["..."],
  "prerequisites": ["fqhc-foundations"],
  "sources": [
    { "id": "phsa-340b", "title": "Public Health Service Act §340B", "url": "..." }
  ],
  "activities": ["01-the-spread", "02-payer-effect"],
  "regulatoryWatch": ["Contract pharmacy restrictions", "Rebate model pilots"]
}
```

### Activity types

| Type | Based on | What it does |
|---|---|---|
| `concept` | Concept Clarifier | One central idea, everyday example, 3 check questions |
| `calc` | Gap Finder | Calculation drill using case FQHC numbers, with worked answer |
| `scenario` | Mistake Detector | Branching decision; wrong answers get a guiding question first, answer after 2 attempts |
| `gap-check` | Knowledge Gap Finder | 5 deceptively simple questions with "what your answer shows" feedback |
| `teach-back` | Feynman Teach Back | Board-member explanation prompt; copy-to-Claude button with a pre-written tutor prompt |
| `capstone` | Learning Path Designer | Multi-step deliverable (e.g., a 340B dependency memo for the case FQHC's board) |

Every activity carries `sources` (IDs from module.json) and `difficulty`.

### Progress

- v1: localStorage, with export/import to a JSON file
- Later: optional accounts, only if sharing requires it (keep account complexity minimal)

## 4. Curriculum map

| # | Module | ID |
|---|---|---|
| 1 | FQHC Foundations (Section 330, scope, UDS, Compliance Manual) | `fqhc-foundations` |
| 2 | Reimbursement (Medicare and Medicaid PPS, MI wraparound, managed care, sliding fee) | `reimbursement` |
| 3 | 340B | `340b` |
| 4 | Grants (Uniform Guidance, Single Audit, Ryan White, school-based, braided funding) | `grants` |
| 5 | Cost Reports | `cost-reports` |
| 6 | Compliance (HIPAA, FTCA, Anti-Kickback/Stark, program integrity) | `compliance` |
| 7 | Capital and Debt (bonds, covenants, days cash, capital planning) | `capital-debt` |
| 8 | Governance (consumer-majority board, finance committee, delegation of authority) | `governance` |
| 9 | Strategy (site economics, value-based contracts, forecasting) | `strategy` |
| 10 | CFO Leadership (org design, external relationships, team development) | `cfo-leadership` |

Target: 20 activities per module, matching Preconnect.

## 5. Content accuracy workflow

1. Draft activity with sources attached
2. Claude checks each claim against the cited primary source and logs it in `docs/VERIFY.md` (claim, source, section, date)
3. The owner reviews the log and marks the activity verified. Nothing is verified until the owner approves it. Then set `lastVerified`; flag anything Michigan-specific with `jurisdiction: MI`
4. Items on a module's `regulatoryWatch` list get rechecked at least quarterly
5. The app shows "Last verified: [date]" on every module

## 6. Case FQHC: Kestrel Bay Community Health Centers (fictional)

**Kestrel Bay Community Health Centers (KBCHC)** is a fictional mid-size health center headquartered in the fictional city of Port Ellis, Michigan. Every calculation and scenario uses it. The app labels it fictional on first use and in the footer. It must never be described with details that match a real health center. Starter profile (all synthetic):

- Annual operating expenses: $85,000,000
- Annual visits: 210,000
- Payer mix (patients by primary insurance, matching UDS Table 4): Medicaid 50%, Medicare 18%, commercial 20%, self-pay 12%
- Pharmacy revenue: $30,000,000, in-house pharmacy plus 3 contract pharmacies
- Debt: one tax-exempt bond, one line of credit, considering new building financing
- Sites: 8 medical, 3 dental, 4 school-based

## 7. Phases

- **Phase 0:** Review this brief, confirm schema and folder structure, list open questions. No code.
- **Phase 1:** App shell (home, module list, module page, activity player for all 6 types, progress, export/import) plus the 340B module as the pilot, about 10 activities.
- **Phase 2:** Finish 340B to 20 activities; add Capital and Debt (time-sensitive) and Reimbursement.
- **Phase 3:** Remaining modules; first role track beyond CFO.
- **Phase 4:** Sharing: invite testers, feedback page, decide on accounts.

## 8. Out of scope for v1

- Any real health center data or PHI
- AI calls inside the app (teach-backs hand off to Claude with a copy button)
- Accounts, payments, certificates

## 9. Decisions

**Settled**

- **Name:** Wraparound
- **Hosting:** repo `wraparound` under the existing `charge-the-line` GitHub account (GitHub Pages, public). Content is public regulation plus a fictional case health center.
- **Audience:** personal use, later shared within the owner's own organization by role track
- **Pilot module:** 340B (module title in the app: "The Spread")
- **Case FQHC:** Kestrel Bay Community Health Centers (fictional)

**Settled December 6, 2026 (details in PHASE0.md, Section 4.1)**

- **No build step:** one `index.html` and plain JavaScript, like Preconnect
- **Visual identity:** Preconnect's design system with a rose accent; light reading theme in Phase 2
- **Shared core:** copy `preconnect-core.js` unchanged if the first Phase 1 check confirms Drill Night stays hidden; otherwise take only the tokens, fonts and CSS
- **Visibility:** unlisted on the Preconnect home page, `noindex`, statistics off until Phase 4
- **Terms:** "net pharmacy margin" and "340B savings" are different figures and are never used interchangeably
- **Pilot scope:** the first 10 activities of 340B are federal, with one on state Medicaid carve-in versus carve-out in general terms; Michigan-specific rules come in Phase 2

**Still open**

1. Module display names (proposed: The Spread for 340B, Covenant for Capital and Debt, Step-Down for Cost Reports)
