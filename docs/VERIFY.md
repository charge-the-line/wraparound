# Verification log

Every factual claim in the course is listed here with the source it was checked against. This log is the owner's review queue: an activity is `checked` when its claims are logged here, and becomes `verified` only when the owner approves it.

**Nothing in this file is verified yet.** All ten 340B pilot activities are `checked`, awaiting the owner's review.

## How to read it

- **Read** says how the source was read on the date given:
  - **Direct**: the passage itself was opened and read in a browser.
  - **Relayed**: the passage was read through a fetch tool that returned a paraphrase with short exact quotes. Treat these as weaker and re-read them first.
- **Section** is the pinpoint inside the source.
- Kestrel Bay's figures, the scenario facts, the everyday examples and the teaching judgments ("a CFO should…") are invented or are opinion. They are not factual claims and are not logged.

## Sources opened

| ID | Source | Where it was read | Date read |
|---|---|---|---|
| `phsa-340b` | 42 U.S.C. § 256b | Cornell Legal Information Institute, law.cornell.edu/uscode/text/42/256b | 2026-12-06 |
| `ssa-1927` | 42 U.S.C. § 1396r-8 | Cornell LII, law.cornell.edu/uscode/text/42/1396r-8 | 2026-12-06 |
| `phsa-330` | 42 U.S.C. § 254b | Cornell LII, law.cornell.edu/uscode/text/42/254b | 2026-12-06 |
| `cfr-447-518` | 42 CFR § 447.518 | eCFR, ecfr.gov/current/title-42/section-447.518 | 2026-12-06 |
| `hrsa-patient-def-1996` | 61 Fed. Reg. 55156 (Oct. 24, 1996), FR Doc. 96-27344 | govinfo.gov, FR-1996-10-24/html/96-27344.htm | 2026-12-06 |
| `hrsa-contract-pharmacy-2010` | 75 Fed. Reg. 10272 (Mar. 5, 2010), FR Doc. 2010-4755 | govinfo.gov, FR-2010-03-05/html/2010-4755.htm | 2026-12-06 |
| `hrsa-duplicate-discount` | HRSA, "Duplicate Discount Prohibition" (page last reviewed July 2020) | hrsa.gov/opa/program-requirements/medicaid-exclusion | 2026-12-06 |
| `hrsa-program-requirements` | HRSA, "Program Requirements" (page last reviewed June 2024) | hrsa.gov/opa/program-requirements | 2026-12-06 |

## Claims

Activity short names: **money** = where-the-money-comes-from, **five** = five-easy-questions, **carve** = carve-in-or-carve-out, **carries** = what-the-pharmacy-carries, **channel** = in-house-or-contract, **board** = explain-it-to-the-board, **medicaid** = medicaid-at-the-contract-pharmacy, **whose** = whose-prescription, **shrinks** = when-a-channel-shrinks, **memo** = dependency-memo, **gloss** = glossary.

| # | Claim as the course states it | Used in | Source | Section | What the source says | Read | Date |
|---|---|---|---|---|---|---|---|
| 1 | Under a 340B agreement a manufacturer may charge a covered entity no more than a ceiling price set by a formula in the statute. | money, gloss | `phsa-340b` | § 256b(a)(1) | The amount paid to the manufacturer "does not exceed an amount equal to the average manufacturer price for the drug … in the preceding calendar quarter, reduced by the rebate percentage described in paragraph (2)." | Direct | 2026-12-06 |
| 2 | Federally qualified health centers are covered entities. | money, gloss | `phsa-340b` | § 256b(a)(4)(A) | "A Federally-qualified health center (as defined in section 1905(l)(2)(B) of the Social Security Act)." | Direct | 2026-12-06 |
| 3 | For a manufacturer's outpatient drugs to be paid for by Medicaid, the manufacturer must also have a 340B agreement. | money | `ssa-1927` | § 1396r-8(a)(1); (a)(5)(A) | (a)(5)(A): a manufacturer meets the requirement if it "has entered into an agreement with the Secretary that meets the requirements of section 256b." (a)(1) makes Medicaid payment conditional on meeting paragraph (5). | (a)(5)(A) Direct; (a)(1) Relayed | 2026-12-06 |
| 4 | A covered entity may not use a 340B drug for a Medicaid claim on which the state collects a rebate (the duplicate discount prohibition). | five, carve, medicaid, gloss | `phsa-340b` | § 256b(a)(5)(A)(i) | "A covered entity shall not request payment under title XIX … with respect to a drug that is subject to an agreement under this section if the drug is subject to the payment of a rebate to the State under section 1927." | Direct | 2026-12-06 |
| 5 | A manufacturer does not have to give a 340B price and pay a Medicaid rebate on the same drug. | carve, five | `hrsa-duplicate-discount` | First paragraph | "manufacturers are not required to provide a discounted 340B price and a Medicaid drug rebate for the same drug. Covered entities must have mechanisms in place to prevent duplicate discounts." | Direct | 2026-12-06 |
| 6 | A covered entity may not resell or transfer a 340B drug to someone who is not its patient. | five, whose, gloss | `phsa-340b` | § 256b(a)(5)(B) | "a covered entity shall not resell or otherwise transfer the drug to a person who is not a patient of the entity." | Direct | 2026-12-06 |
| 7 | A person is a patient only if the entity maintains records of the person's health care, and the care comes from a professional employed by the entity or under an arrangement (such as referral for consultation) such that responsibility for the care remains with the entity. | five, whose | `hrsa-patient-def-1996` | 61 Fed. Reg. 55157-58, part (C), criteria 1 and 2 | Criterion 1: "the covered entity maintains records of the individual's health care." Criterion 2: care from a professional "either employed by the covered entity or provides health care under contractual or other arrangements (e.g. referral for consultation) such that responsibility for the care provided remains with the covered entity." | Direct | 2026-12-06 |
| 8 | A health center's nongrant income may go to other purposes only if they are not prohibited and the use furthers the objectives of the project. | five | `phsa-330` | § 254b(e)(5)(D) | Nongrant funds "may be used for such other purposes as are not specifically prohibited under this section" if "such use furthers the objectives of the project." | Relayed | 2026-12-06 |
| 9 | At enrollment each covered entity site tells HRSA whether it will use 340B drugs for Medicaid fee-for-service patients (carve-in) or buy those drugs another way (carve-out). | carve, gloss | `hrsa-duplicate-discount` | Second paragraph | "a covered entity site must inform HRSA whether it will use 340B drugs for its Medicaid fee-for-service patients (carve-in), or whether it will purchase drugs for its Medicaid fee-for-service patients through other mechanisms (carve-out)." | Direct | 2026-12-06 |
| 10 | A site that carves in lists the Medicaid billing numbers it will use, and those appear on HRSA's Medicaid Exclusion File. A site that carves out lists nothing. | carve, gloss | `hrsa-duplicate-discount` | Bulleted list and following paragraph | A carve-in site "is required to list each Medicaid state it plans to bill and the corresponding billing number(s)"; a site "should not list any Medicaid state for which the covered entity site will carve-out"; the information "will be reflected on the HRSA Medicaid Exclusion File." | Direct | 2026-12-06 |
| 11 | The Medicaid Exclusion File applies to Medicaid fee-for-service only, not Medicaid managed care. | carve, medicaid, gloss | `hrsa-duplicate-discount` | Paragraph beginning "The data on the HRSA MEF" | "The data on the HRSA MEF applies to Medicaid fee-for-service only, and does not apply to Medicaid managed care organizations (MCO)." | Direct | 2026-12-06 |
| 12 | Covered entities must keep their Medicaid Exclusion File information accurate. | carve | `hrsa-duplicate-discount` | Paragraph beginning "Covered entities are required" | "Covered entities are required to ensure that the information listed on the HRSA MEF is accurate." | Direct | 2026-12-06 |
| 13 | Federal rules require a state's payment method for drugs dispensed by covered entities and their contract pharmacies to follow the federal definition of actual acquisition cost. | carve | `cfr-447-518` | 42 CFR § 447.518(a)(1)-(2) | The State plan must describe the payment methodology for drugs dispensed by a covered entity and by its contract pharmacy; that methodology "must be in accordance with the definition of AAC in § 447.502." | Direct | 2026-12-06 |
| 14 | Under HRSA's contract pharmacy guidance the covered entity buys the drug and keeps title to it, even when an outside pharmacy dispenses it. | channel, gloss | `hrsa-contract-pharmacy-2010` | Section C(3), element (a) | "The covered entity will purchase the drug, maintain title to the drug and assume responsibility for establishing its price." A "ship to, bill to" procedure is used. | Direct | 2026-12-06 |
| 15 | A covered entity may use more than one contract pharmacy. | channel | `hrsa-contract-pharmacy-2010` | Section C(2) | Covered entities "may pursue more complex arrangements that include multiple pharmacies only if" five listed conditions are met. | Relayed | 2026-12-06 |
| 16 | Using contract pharmacies is voluntary. | shrinks | `hrsa-contract-pharmacy-2010` | Background | Covered entities "are not required to use multiple contract pharmacies or any contract pharmacy at all." | Relayed | 2026-12-06 |
| 17 | 340B drugs may not be used for Medicaid prescriptions at a contract pharmacy unless the covered entity, the pharmacy and the state Medicaid agency have an arrangement to prevent duplicate discounts, which the covered entity reports to HRSA. | medicaid | `hrsa-contract-pharmacy-2010` | Section C(3), element (i) | "Neither party will use drugs purchased under section 340B to dispense Medicaid prescriptions, unless the covered entity, the contract pharmacy and the State Medicaid agency have established an arrangement to prevent duplicate discounts. Any such arrangement shall be reported to the OPA, HRSA, by the covered entity." | Direct | 2026-12-06 |
| 18 | The covered entity remains responsible at all times for drugs it purchases through a contract pharmacy. | medicaid, whose | `hrsa-contract-pharmacy-2010` | Section C(4) | "The covered entity remains responsible at all times for the disposition of covered outpatient drugs it purchases through a contract pharmacy." | Direct | 2026-12-06 |
| 19 | A covered entity that determines diversion (or a duplicate discount) has occurred must take immediate remedial action and notify HRSA's Office of Pharmacy Affairs of the problem and the remedy. | whose | `hrsa-contract-pharmacy-2010` | Section C(4), last sentence | "it must take immediate remedial action to assure compliance and notify the OPA about such compliance problems and actions taken to remedy those problems." | Direct | 2026-12-06 |
| 20 | The covered entity is to compare its prescribing records periodically with the contract pharmacy's dispensing records. | whose | `hrsa-contract-pharmacy-2010` | Section C(3), element (g) | "The covered entity will establish a process for periodic comparison of its prescribing records with the contract pharmacy's dispensing records to detect potential irregularities." | Direct | 2026-12-06 |
| 21 | Annual audits by an independent outside auditor are expected. | whose | `hrsa-contract-pharmacy-2010` | Section C(4) | "Annual audits performed by an independent, outside auditor with experience auditing pharmacies are expected, although the exact method of ensuring compliance is left up to the covered entity." | Direct | 2026-12-06 |
| 22 | A covered entity that violates the resale or duplicate discount rules is liable to the manufacturer for the amount of the discount, after an audit and notice and hearing. | whose, board | `phsa-340b` | § 256b(a)(5)(D) | After audit "and after notice and hearing," a covered entity in violation "shall be liable to the manufacturer … in an amount equal to the reduction in the price of the drug." | Direct | 2026-12-06 |
| 23 | The Secretary and the manufacturer may audit a covered entity's records. | cited in whose | `phsa-340b` | § 256b(a)(5)(C) | "A covered entity shall permit the Secretary and the manufacturer … to audit at the Secretary's or the manufacturer's expense the records of the entity." | Direct | 2026-12-06 |

## Not verified, or verified only in part

These are the items for the owner to look at first.

1. **Whether the 1996 and 2010 HRSA notices are still current.** Both were read as published. I did not check whether either has since been amended, withdrawn, or limited by a court decision. Claims 7 and 14 to 21 depend on them.
2. **The statutes were read on an unofficial site.** Cornell LII showed no "current through" date. The official site (uscode.house.gov) returned an error for the address I tried, so the text was not compared with the official edition.
3. **Relayed readings** (claims 3 in part, 8, 15, 16): the fetch tool returned paraphrase with short quotes, not the full passage. The quotes match the claim, but the surrounding text was not seen.
4. **"The statute does not pay the health center anything" and "the statute says nothing about what a payer reimburses"** (money). These are claims that something is absent. I read § 256b(a)(1), (a)(4), (a)(5) and part of (d)(2), not the whole section.
5. **"Carving in does not mean keeping a spread on Medicaid fee-for-service"** (carve). This is my reading of claim 13. The definition of actual acquisition cost in 42 CFR § 447.502 was not opened, and the claim says nothing about dispensing fees.
6. **"Managed care claims need some other way of being identified"** (carve) is an inference from claims 4 and 11, not a quotation. 42 U.S.C. § 1396r-8(j)(1) was read directly and says drugs dispensed by Medicaid managed care organizations and "subject to discounts under section 256b" are not subject to that section's rebate requirements, which supports it.
7. **"How each state handles 340B drugs in managed care, and what it pays, differs from state to state"** (carve, medicaid). A general statement; no source was checked for it.
8. **The purpose of the Medicaid Exclusion File** (that states use it to leave claims out of rebate requests). The HRSA page read does not say this in so many words, so the course no longer states it.
9. **Regulatory watch items were not researched.** Manufacturer restrictions on contract pharmacies: nothing read. Rebate models: HRSA's 340B site lists a "340B Rebate Model Pilot Program" page in its menu; the page itself was not read. The course describes only the upfront-discount arrangement and may be incomplete if that pilot changes how some drugs are purchased.
10. **Michigan.** No Michigan source was opened. No activity makes a Michigan claim.

## Corrections made while checking

- The Phase 0 examples cited the patient definition as 61 Fed. Reg. 43549. That page is the 1996 contract pharmacy notice. The patient definition is at **61 Fed. Reg. 55156** (Oct. 24, 1996). Fixed in the content; `PHASE0.md` is left as approved and now out of date on this point.
- The source addresses in `PHASE0.md` for the U.S. Code did not work and were replaced.
- The Phase 0 draft said "nobody sends the health center a 340B check." The course now says only what the statute was read to say: it limits a price (see item 4 above).
