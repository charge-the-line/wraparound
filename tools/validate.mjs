// Checks every content file. Run before every commit: node tools/validate.mjs
// Exits 1 on any error. What it enforces is listed in docs/CONTENT-GUIDE.md.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { C, readJson, catalogText } from './build-catalog.mjs';
const WA = createRequire(import.meta.url)('../wa-lib.js');

const errors = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const TYPES = ['concept', 'calc', 'scenario', 'gap-check', 'teach-back', 'capstone'];
const STATUSES = ['draft', 'checked', 'verified', 'needs-recheck'];
const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const SPECIAL = { response: '', mustCover: '', rubric: '' };

// ---------- shared files
const sources = new Set(readJson(C('sources.json')).sources.map(s => s.id));
for (const s of readJson(C('sources.json')).sources) for (const k of ['id', 'kind', 'title', 'citation', 'publisher', 'url']) if (!s[k]) err('sources.json', `${s.id || '?'} is missing ${k}`);
const glossary = new Set(readJson(C('glossary.json')).terms.map(t => t.term.toLowerCase()));
for (const t of readJson(C('glossary.json')).terms) for (const c of t.sources || []) if (!sources.has(c.ref)) err('glossary.json', `${t.term}: unknown source ${c.ref}`);

// ---------- case profile
const profile = readJson(C('case-fqhc/profile.json'));
let caseEnv = {};
try { caseEnv = WA.caseEnv(profile); } catch (e) { err('profile.json', e.message); }
{
  const f = profile.facts, sum = o => Object.values(o).reduce((a, b) => a + b, 0), near = (a, b) => Math.abs(a - b) < 1e-6;
  const chk = (ok, msg) => { if (!ok) err('profile.json', msg); };
  chk(profile.fictional === true, 'must be marked fictional');
  chk(near(f.payerMix.medicaid + f.payerMix.medicare + f.payerMix.commercial + f.payerMix.selfPay, 1), 'payer mix does not sum to 100%');
  chk(sum(f.patients.byPrimaryInsurance) === f.patients.total, 'patients by primary insurance do not sum to total patients');
  for (const k of Object.keys(f.patients.byPrimaryInsurance)) chk(near(f.patients.byPrimaryInsurance[k], f.patients.total * f.payerMix[k]), `patients (${k}) do not match the payer mix`);
  chk(f.revenue.total === sum(f.revenue) - f.revenue.total, 'revenue lines do not sum to total revenue');
  chk(f.revenue.total - f.expenses.operating === f.operatingMargin, 'revenue minus operating expenses is not the operating margin');
  chk(f.pharmacy.inHouse.revenue + f.pharmacy.contract.revenue === f.revenue.pharmacy, 'in-house plus contract revenue is not pharmacy revenue');
  chk(f.sites.medical + f.sites.dental + f.sites.schoolBased === f.sites.total, 'site counts do not sum to the total');
  for (const ch of ['inHouse', 'contract']) chk(f.pharmacy[ch].drugCostNon340b > f.pharmacy[ch].drugCost340b, `${ch}: non-340B drug cost must be higher than 340B drug cost`);
  // reimbursement: visits and revenue by payer must tie to the totals already in the profile
  const rb = f.reimbursement, vp = f.visits;
  chk(sum(vp.byPayer) === vp.total, 'visits by payer do not sum to total visits');
  for (const k of Object.keys(vp.byPayer)) chk(near(f.patients.byPrimaryInsurance[k] * vp.perPatient[k], vp.byPayer[k]), `visits (${k}) are not patients times visits per patient`);
  chk(rb.medicare.revenue === vp.byPayer.medicare * rb.medicare.ppsRate, 'Medicare revenue is not visits times rate');
  chk(rb.medicaid.managedCareVisits + rb.medicaid.feeForServiceVisits === vp.byPayer.medicaid, 'Medicaid managed care and fee-for-service visits do not sum to Medicaid visits');
  chk(near(vp.byPayer.medicaid * rb.medicaid.managedCareShare, rb.medicaid.managedCareVisits), 'managed care visits are not the managed care share of Medicaid visits');
  chk(rb.medicaid.planPayments === rb.medicaid.managedCareVisits * rb.medicaid.planPaymentPerVisit, 'plan payments are not managed care visits times the plan payment');
  chk(rb.medicaid.wraparoundPerVisit === rb.medicaid.ppsRate - rb.medicaid.planPaymentPerVisit, 'wraparound per visit is not the PPS rate less the plan payment');
  chk(rb.medicaid.wraparoundPayments === rb.medicaid.managedCareVisits * rb.medicaid.wraparoundPerVisit, 'wraparound payments do not tie');
  chk(rb.medicaid.feeForServicePayments === rb.medicaid.feeForServiceVisits * rb.medicaid.ppsRate, 'fee-for-service payments do not tie');
  chk(rb.medicaid.planPayments + rb.medicaid.wraparoundPayments + rb.medicaid.feeForServicePayments === rb.medicaid.revenue, 'Medicaid revenue does not add up');
  chk(rb.medicaid.revenue === vp.byPayer.medicaid * rb.medicaid.ppsRate, 'Medicaid revenue is not visits times the PPS rate');
  chk(rb.commercial.revenue === vp.byPayer.commercial * rb.commercial.averagePayment, 'commercial revenue is not visits times average payment');
  chk(rb.selfPay.charges === vp.byPayer.selfPay * rb.selfPay.chargePerVisit, 'self-pay charges are not visits times the full charge');
  chk(rb.selfPay.charges - rb.selfPay.slidingFeeDiscounts - rb.selfPay.uncollected === rb.selfPay.collections, 'self-pay charges less discounts and uncollected is not collections');
  chk(rb.medicare.revenue + rb.medicaid.revenue + rb.commercial.revenue + rb.selfPay.collections === f.revenue.patientServicesNet, 'revenue by payer does not sum to patient services revenue');
  // costs: cost centers and service lines must tie to totals already in the profile
  const cs = f.costs, mc = f.medicareCoinsurance, ph = f.pharmacy;
  chk(sum(cs.direct) + sum(cs.overhead) === f.expenses.operating, 'direct and overhead cost centers do not sum to operating expenses');
  chk(cs.direct.pharmacy === ph.inHouse.drugCost340b + ph.contract.drugCost340b + ph.inHouse.operatingCost + ph.contract.dispensingAndAdminFees + ph.contract.tpaFees, 'pharmacy cost center does not equal the pharmacy costs already in the profile');
  chk(sum(vp.byServiceLine) === vp.total, 'visits by service line do not sum to total visits');
  for (const k of Object.keys(cs.direct)) chk(cs.statistics.squareFeet[k] > 0 && cs.statistics.itUsers[k] > 0, `cost center ${k} is missing an allocation statistic`);
  chk(mc.maximum === vp.byPayer.medicare * rb.medicare.ppsRate * 0.2, 'Medicare coinsurance is not 20 percent of visits times the rate');
  chk(mc.paidBySecondPayers + mc.slidingFeeDiscounts + mc.collectedFromPatients + mc.uncollected === mc.maximum, 'the four pieces of Medicare coinsurance do not sum to the total');
  chk(mc.uncollectedWithDocumentation <= mc.uncollected, 'documented bad debt exceeds uncollected coinsurance');
  chk(mc.slidingFeeWithIndigenceDetermination <= mc.slidingFeeDiscounts, 'indigence determinations exceed the sliding fee discounts on Medicare coinsurance');
  // new site: visits, revenue and cost must tie to the figures Covenant already uses
  const ns = f.newSite, bld = f.debt.proposed.building, mv = ns.matureVisitsByPayer, siteV = sum(mv);
  const spv = rb.selfPay.collections / vp.byPayer.selfPay;
  const siteRev = mv.medicaid * rb.medicaid.ppsRate + mv.medicare * rb.medicare.ppsRate + mv.commercial * rb.commercial.averagePayment + mv.selfPay * spv;
  chk(Math.abs(siteRev - bld.mature.revenue) < 0.01, 'new site visits by payer at the existing rates do not give the established-year revenue');
  chk(ns.visitsByYear.y4 === siteV && ns.visitsByYear.y5 === siteV, 'new site visits in years 4 and 5 must equal the established-year visits');
  chk(Math.abs(bld.mature.revenue * ns.visitsByYear.y1 / siteV - bld.rampYear.revenue) < 0.01, 'new site year 1 visits do not give the first-year revenue');
  chk(ns.operatingCostByYear.y1 === bld.rampYear.operatingCost && ns.operatingCostByYear.y4 === bld.mature.operatingCost && ns.operatingCostByYear.y5 === bld.mature.operatingCost, 'new site costs by year do not match the first-year and established-year costs');
  chk(ns.visitsByYear.y1 < ns.visitsByYear.y2 && ns.visitsByYear.y2 < ns.visitsByYear.y3 && ns.visitsByYear.y3 < siteV, 'new site visits must rise each year until established');
  // governance: board composition, reserves and limits must be consistent with the rest of the profile
  const gv = f.governance, bd = gv.board;
  chk(bd.patientMembers + bd.nonPatientMembers === bd.members, 'board members do not sum');
  chk(bd.members >= 9 && bd.members <= 25, 'board size is outside 9 to 25');
  chk(bd.patientMembers / bd.members >= 0.51, 'the board has no patient majority');
  chk(bd.nonPatientHealthCareIncome <= bd.nonPatientMembers / 2, 'too many non-patient members earn their income from health care');
  chk(gv.reserve.boardDesignated < f.cash.unrestricted, 'the board-designated reserve must be part of unrestricted cash');
  chk(gv.audit.otherFederalAwards <= f.revenue.otherGrantsAndContracts, 'other federal awards exceed other grants and contracts');
  chk(gv.delegation.cfoBudgeted < gv.delegation.ceoBudgeted && gv.delegation.ceoUnbudgeted < gv.delegation.ceoBudgeted, 'delegation limits are out of order');
  chk(gv.reserveRequest > gv.delegation.ceoUnbudgeted && gv.reserveRequest < gv.reserve.boardDesignated, 'the reserve request must exceed the CEO limit and fit inside the reserve');
  // compliance: the overpayment, breach and screening examples must fit the rules they illustrate and the rest of the profile
  const cp = f.compliance, nv = cp.nurseVisits, br = cp.breach, sc = cp.screening;
  chk(near((1 - nv.medicarePaidShare) * rb.medicare.revenue, mc.maximum), 'the Medicare paid share does not match the coinsurance already in the profile');
  chk(nv.months <= 72 && nv.claimsPerMonth * nv.months < vp.byPayer.medicare, 'the nurse-visit claims must fall inside the six-year lookback and be fewer than a year of Medicare visits');
  chk(nv.sampleErrors < nv.sampleSize && nv.investigationDays <= 180, 'the audit sample or the investigation length is out of range');
  chk(br.homeStateResidents > 500 && br.otherStateA <= 500 && br.otherStateB <= 500, 'the breach must pass the media line in the home state only');
  chk(br.smallBreachRecords < 500 && br.smallBreachDayOfYear <= 365, 'the small breach must be under 500 records and inside the year');
  chk(br.earlyNoticeDays + br.assessmentDays < 60, 'the breach example must still be inside the 60-day notice period');
  chk(sc.people > f.governance.board.members && sc.excludedMonths > 0 && sc.excludedMonthlyCost > 0, 'the screening figures are out of range');
  // foundations: the service area and the patient counts by service category must fit the rest of the profile
  const fd = f.foundations, sa = fd.serviceArea, pc = fd.patientsByServiceCategory;
  chk(sa.patientsInArea <= f.patients.total && sa.patientsInArea / f.patients.total >= 0.75, 'the service area must hold at least 75 percent of patients');
  chk(sa.lowIncomePatientsInArea <= sa.patientsInArea && sa.lowIncomePopulation < sa.population && sa.lowIncomePatientsInArea < sa.lowIncomePopulation && sa.patientsInArea < sa.population, 'the service area figures are out of order');
  chk(Object.values(pc).every(n => n <= f.patients.total) && sum(pc) >= f.patients.total, 'patients by service category must each fit inside total patients and together cover them');
  chk(pc.medical <= f.visits.byServiceLine.medical && pc.dental <= f.visits.byServiceLine.dental && pc.behavioralHealth <= f.visits.byServiceLine.behavioralHealth, 'a service category has more patients than visits');
  // grants: the named awards must add up to the existing grants line and the existing federal total, and each budget must tie to its award
  const gr = f.grants, rwb = gr.ryanWhiteBudget, sbb = gr.schoolBasedBudget, sp = gr.sharedPosition;
  chk(sum(gr.awards) === f.revenue.otherGrantsAndContracts, 'the named awards must add up to other grants and contracts');
  chk(gr.awards.ryanWhite + gr.awards.schoolBased === f.governance.audit.otherFederalAwards, 'the federal awards must add up to other federal awards');
  const rwMtdc = rwb.salariesAndFringe + rwb.supplies + rwb.travel + rwb.contractedServices + Math.min(rwb.subaward, 50000);
  const rwDirect = rwb.salariesAndFringe + rwb.supplies + rwb.travel + rwb.contractedServices + rwb.subaward + rwb.equipment + rwb.rent;
  chk(rwDirect + rwb.indirectCharged === gr.awards.ryanWhite, 'the Ryan White budget must add up to the award');
  chk(rwb.indirectCharged + rwb.directAdministration <= 0.10 * gr.awards.ryanWhite + 1e-6, 'Ryan White administrative costs are over the 10 percent limit');
  chk(rwb.indirectCharged <= 0.15 * rwMtdc + 1e-6 && rwb.directAdministration <= rwb.salariesAndFringe, 'the Ryan White indirect charge is over the de minimis rate');
  chk(sbb.directCosts + sbb.indirectCharged === gr.awards.schoolBased && Math.abs(sbb.indirectCharged - 0.15 * sbb.modifiedTotalDirectCosts) < 1e-6 && sbb.modifiedTotalDirectCosts <= sbb.directCosts, 'the school-based budget must add up to the award at the de minimis rate');
  chk(Math.abs(sum(sp.budget) - 1) < 1e-9 && Math.abs(sum(sp.actual) - 1) < 1e-9, 'the shared position must be charged exactly once');
  chk(gr.ryanWhiteProgram.clientsWithCoverage <= gr.ryanWhiteProgram.clients, 'more Ryan White clients have coverage than there are clients');
  chk(gr.wrongAward.monthlyCost * gr.wrongAward.months > gr.wrongAward.schoolBasedBudgetLeft, 'the wrong-award example needs a cost larger than the budget left');
  chk(gr.indirect.capitalizationLevel < 10000 && gr.indirect.sterilizerCost > gr.indirect.capitalizationLevel && gr.indirect.sterilizerCost < 10000 && rwb.equipment >= 10000, 'the equipment examples are on the wrong side of the line');
  // finance team: the department must fit inside the administration cost, and the examples must sit on the right side of each line
  const ft = f.financeTeam, fr = ft.roles, ep = ft.executivePay, cmp = ft.comparability, kp = ft.keyPerson;
  const ftSalaries = Object.values(fr).reduce((t, r) => t + r.salaries, 0);
  const ftCost = ftSalaries * (1 + ft.fringeRate) + ft.otherCosts;
  chk(ftCost <= f.costs.overhead.administration, 'the finance department costs more than the administration cost it sits inside');
  chk(ft.auditFee <= ft.otherCosts, 'the audit fee must sit inside the other finance costs');
  chk(fr.accounting.generalLedger + fr.accounting.accountsPayable === fr.accounting.headcount, 'the accounting team does not add up');
  chk(Object.values(fr).every(r => r.headcount >= 1 && r.salaries > 0), 'every finance role needs a headcount and salaries');
  chk(kp.documented <= kp.controllerOnly && kp.controllerOnly <= kp.closeTasks, 'the year-end task counts are out of order');
  chk(cmp.low < cmp.median && cmp.median < cmp.high, 'the comparability range is out of order');
  chk(ep.ceoSalary + ep.ceoOtherCompensation > cmp.low && ep.ceoSalary + ep.ceoOtherCompensation < cmp.high, "the chief executive's pay today must sit inside the survey range");
  chk(ep.ceoSalary * (1 + ep.proposedRaise) + ep.ceoOtherCompensation > cmp.high, 'the proposed raise must take pay above the survey range');
  chk(ep.ceoGrantEffort > 0 && ep.ceoGrantEffort <= 1 && ep.cfoGrantEffort > 0 && ep.cfoGrantEffort <= 1 && ep.psychiatristFte > 0 && ep.psychiatristFte < 1, 'the shares of time must be fractions');
  chk(ep.psychiatristPay / ep.psychiatristFte > ep.psychiatristPay, 'the part-time example needs a full-time rate above the pay');
  chk(fr.controller.salaries <= 150000 && fr.cfo.salaries > 150000, 'the Form 990 example needs the controller at or under the key employee test and the CFO over the Schedule J test');
  // debt: every derived figure must tie to its inputs
  const dx = f.debt.existing, dp = f.debt.proposed;
  chk(near(dx.bond.outstanding * dx.bond.rate, dx.bond.annualInterest), 'existing bond interest is not balance times rate');
  chk(near(dx.lineOfCredit.drawn * dx.lineOfCredit.rate, dx.lineOfCredit.annualInterest), 'line of credit interest is not drawn balance times rate');
  chk(dx.bond.annualInterest + dx.lineOfCredit.annualInterest === f.expenses.interest, 'interest expense is not the sum of interest on existing debt');
  chk(dx.bond.annualInterest + dx.bond.annualPrincipal + dx.lineOfCredit.annualInterest === dx.annualDebtService, 'existing debt service does not add up');
  chk(sum(dp.uses) === dp.par, 'uses of proceeds do not sum to the amount borrowed');
  chk(dp.uses.refinanceBond === dx.bond.outstanding && dp.uses.repayLineOfCredit === dx.lineOfCredit.drawn, 'refinancing amounts do not match the existing debt');
  chk(near(dp.par * dp.rate, dp.firstYearInterest), 'first-year interest is not amount borrowed times rate');
  chk(dp.firstYearInterest + dp.firstYearPrincipal === dp.annualDebtService, 'first-year interest plus principal is not the annual debt service');
  chk(Math.abs(dp.par * dp.rate / (1 - Math.pow(1 + dp.rate, -dp.termYears)) - dp.annualDebtService) < 1, 'annual debt service is not the level payment for this amount, rate and term');
  chk(dp.uses.buildingPurchase - dp.building.land + dp.uses.renovation === dp.building.depreciableCost, 'depreciable cost is not purchase less land plus renovation');
  chk(near(dp.building.depreciableCost / dp.building.usefulLifeYears, dp.building.annualDepreciation), 'new depreciation is not cost divided by useful life');
  for (const [k, v] of Object.entries(profile.vars)) { if (!v.label) err('profile.json', `var ${k} has no label`); if (!WA.FORMATS.includes(v.unit)) err('profile.json', `var ${k} has unknown unit ${v.unit}`); }
}

// ---------- text checks used on every string in an activity
function walkStrings(o, fn, key) {
  if (typeof o === 'string') fn(o, key);
  else if (Array.isArray(o)) o.forEach(x => walkStrings(x, fn, key));
  else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) walkStrings(v, fn, k);
}
const NOT_PROSE = new Set(['expr', 'locator', 'ref', 'id', 'type', 'format', 'next', 'start', 'kind', 'lastVerified', 'checkedOn', 'asOf']);
function checkText(where, obj, env) {
  walkStrings(obj, (s, key) => {
    if (NOT_PROSE.has(key)) return;
    if (/<[a-z/][^>]*>/i.test(s)) err(where, `raw HTML is not allowed: "${s.slice(0, 50)}"`);
    try { WA.fill(s, env, SPECIAL); } catch (e) { err(where, e.message); }
    for (const t of WA.tokens(s)) if (t.format && !WA.FORMATS.includes(t.format)) err(where, `unknown format in {{${t.name}|${t.format}}}`);
    // Case numbers must come through tokens, never be typed. Years and citations are the exceptions.
    const bare = s.replace(/\{\{[^}]*\}\}/g, '').replace(/\b(19|20)\d{2}\b/g, '').match(/\$\s?\d|\d{1,3}(,\d{3})+|\b\d{4,}\b/g);
    if (bare && key !== 'values') err(where, `typed number ${JSON.stringify(bare)} in "${s.slice(0, 50)}…": use a {{token}}`);
    for (const m of s.matchAll(/\[\[([^\]]+)\]\]/g)) if (!glossary.has(m[1].toLowerCase())) err(where, `[[${m[1]}]] is not in the glossary`);
  });
}

// ---------- modules and activities
const curriculum = readJson(C('curriculum.json')).modules;
const moduleIds = new Set(curriculum.map(m => m.id));
const built = {};
for (const dir of fs.readdirSync(C('modules')).sort()) {
  const where = `modules/${dir}`;
  const m = readJson(C(`${where}/module.json`));
  if (m.id !== dir) err(where, 'module id does not match its folder');
  if (!moduleIds.has(m.id)) err(where, 'module is not listed in curriculum.json');
  const cur = curriculum.find(c => c.id === m.id);
  if (cur && (cur.title !== m.title || cur.subject !== m.subject)) err(where, 'title or subject differs from curriculum.json');
  for (const b of m.bestAfter || []) if (!moduleIds.has(b)) err(where, `bestAfter names unknown module ${b}`);
  const objectives = new Set(m.objectives.map(o => o.id));
  const listed = m.units.flatMap(u => u.activities);
  if (new Set(listed).size !== listed.length) err(where, 'an activity is listed twice');
  const files = fs.readdirSync(C(`${where}/activities`)).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5));
  for (const f of files) if (!listed.includes(f)) err(where, `activity file ${f}.json is not listed in module.json`);
  const watchIds = new Set((m.regulatoryWatch || []).map(w => w.id));
  for (const w of m.regulatoryWatch || []) {
    for (const a of w.affects) if (!listed.includes(a)) err(where, `regulatoryWatch ${w.id} names unknown activity ${a}`);
    for (const k of ['lastChecked', 'nextCheck']) if (w[k] != null && !DATE.test(w[k])) err(where, `regulatoryWatch ${w.id}: ${k} must be a date`);
  }
  built[m.id] = listed;

  for (const id of listed) {
    const aw = `${where}/activities/${id}.json`;
    if (!files.includes(id)) { err(aw, 'listed in module.json but the file does not exist'); continue; }
    const a = readJson(C(aw));
    const b = a.body || {};
    if (a.schema !== 1) err(aw, 'schema must be 1');
    if (a.id !== id || !ID.test(id)) err(aw, 'id must match the file name and be lowercase-with-hyphens');
    if (!TYPES.includes(a.type)) err(aw, `unknown type ${a.type}`);
    for (const k of ['title', 'summary']) if (!a[k]) err(aw, `missing ${k}`);
    if (!Number.isInteger(a.minutes) || a.minutes < 1) err(aw, 'minutes must be a whole number');
    if (![1, 2, 3].includes(a.difficulty)) err(aw, 'difficulty must be 1, 2 or 3');
    for (const o of a.objectives || []) if (!objectives.has(o)) err(aw, `unknown objective ${o}`);
    if (!(a.objectives || []).length) err(aw, 'needs at least one objective');
    for (const j of a.jurisdiction || []) if (!m.jurisdiction.includes(j)) err(aw, `jurisdiction ${j} is not in the module's list`);
    if (!(a.jurisdiction || []).length) err(aw, 'needs a jurisdiction');
    if (!(a.sources || []).length) err(aw, 'needs at least one source');
    for (const s of a.sources || []) { if (!sources.has(s.ref)) err(aw, `unknown source ${s.ref}`); if (!s.locator) err(aw, `source ${s.ref} has no locator`); }
    if (!STATUSES.includes(a.status)) err(aw, `unknown status ${a.status}`);
    if (a.status === 'verified' ? !DATE.test(a.lastVerified || '') : a.lastVerified !== null) err(aw, 'lastVerified must be a date when status is verified, and null otherwise');
    if (a.status === 'checked' && !DATE.test(a.checkedOn || '')) err(aw, 'status checked needs a checkedOn date');
    for (const w of a.watch || []) if (!watchIds.has(w)) err(aw, `unknown watch item ${w}`);
    // Contract terms are not law. A module can require every activity to say which kind of claim it makes,
    // and any activity that states market practice must label it on screen.
    if (m.requireBasis || a.basis) {
      if (!['rule', 'market-practice', 'mixed'].includes(a.basis)) err(aw, 'basis must be "rule", "market-practice" or "mixed"');
      if (a.basis !== 'rule' && !/\(\((practice|typical)\)\)/.test(JSON.stringify(b))) err(aw, 'states practice but never shows the ((practice)) or ((typical)) label');
    }

    let env = { ...caseEnv };
    try { env = WA.activityEnv(profile, a); } catch (e) { err(aw, e.message); }
    checkText(aw, { title: a.title, summary: a.summary, body: b }, env);

    const calcSteps = [...(b.steps || []), ...(b.parts || []).filter(p => p.kind === 'calc')];
    for (const s of calcSteps) {
      if (!WA.FORMATS.includes(s.format)) err(aw, `step ${s.id}: unknown format ${s.format}`);
      if (typeof s.expected !== 'number' || typeof s.tolerance !== 'number') { err(aw, `step ${s.id}: expected and tolerance must be numbers`); continue; }
      if (!WA.answerOk(env[s.id], s)) err(aw, `step ${s.id}: formula gives ${env[s.id]} but expected is ${s.expected}`);
      // the answer as the app would display it must itself be accepted when typed back in
      if (!WA.answerOk(WA.parseAnswer(WA.fmt(env[s.id], s.format), s.format), s)) err(aw, `step ${s.id}: the displayed answer ${WA.fmt(env[s.id], s.format)} would be marked wrong`);
      for (const k of ['prompt', 'worked']) if (!s[k]) err(aw, `step ${s.id}: missing ${k}`);
    }
    const oneCorrect = (q, label) => { if ((q.options || []).filter(o => o.correct === true).length !== 1) err(aw, `${label}: needs exactly one correct option`); };
    if (a.type === 'concept') {
      for (const k of ['idea', 'explain', 'everyday', 'inPractice']) if (!b[k]) err(aw, `missing body.${k}`);
      // A fast-moving topic carries a dated status block, so the reader always sees how old it is.
      if (b.status && (!DATE.test(b.status.asOf || '') || !b.status.text)) err(aw, 'body.status needs asOf (a date) and text');
      if ((b.checks || []).length !== 3) err(aw, 'a concept has exactly 3 checks');
      (b.checks || []).forEach((q, i) => { oneCorrect(q, `check ${i + 1}`); if (!q.why) err(aw, `check ${i + 1}: missing why`); });
    }
    if (a.type === 'calc') {
      if (!(b.steps || []).length) err(aw, 'a calc needs steps');
      for (const i of b.inputs || []) if (!(i in caseEnv)) err(aw, `input ${i} is not a case variable`);
      for (const k of ['setup', 'takeaway']) if (!b[k]) err(aw, `missing body.${k}`);
    }
    if (a.type === 'scenario') {
      const nodes = b.nodes || {};
      if (!nodes[b.start]) err(aw, 'start does not name a node');
      const seen = new Set(); let cur = b.start;
      while (cur && cur !== 'end' && nodes[cur] && !seen.has(cur)) { seen.add(cur); cur = (nodes[cur].choices.find(c => c.best) || {}).next; }
      if (cur !== 'end') err(aw, 'following the best choices does not reach "end"');
      for (const [nid, n] of Object.entries(nodes)) {
        if (!seen.has(nid)) err(aw, `node ${nid} is never reached`);
        if (n.choices.filter(c => c.best).length !== 1) err(aw, `node ${nid}: needs exactly one best choice`);
        if (!n.reveal) err(aw, `node ${nid}: missing reveal`);
        for (const c of n.choices) {
          if (!c.best && !c.guide) err(aw, `node ${nid} choice ${c.id}: a wrong choice needs a guiding question`);
          if (c.best && !c.next) err(aw, `node ${nid}: the best choice needs next`);
          if (c.next && c.next !== 'end' && !nodes[c.next]) err(aw, `node ${nid} choice ${c.id}: next names unknown node`);
        }
      }
      for (const k of ['situation', 'debrief']) if (!b[k]) err(aw, `missing body.${k}`);
    }
    if (a.type === 'gap-check') {
      if ((b.questions || []).length !== 5) err(aw, 'a gap-check has exactly 5 questions');
      (b.questions || []).forEach((q, i) => { oneCorrect(q, `question ${i + 1}`); for (const o of q.options) if (!o.shows) err(aw, `question ${i + 1}: every option needs "shows"`); });
    }
    if (a.type === 'teach-back') {
      for (const k of ['audience', 'prompt', 'modelAnswer', 'tutor']) if (!b[k]) err(aw, `missing body.${k}`);
      if (!(b.mustCover || []).length) err(aw, 'needs mustCover');
      if (!/\{\{response\}\}/.test(b.tutor || '')) err(aw, 'tutor prompt must contain {{response}}');
    }
    if (a.type === 'capstone') {
      if (!(b.parts || []).length || !(b.rubric || []).length) err(aw, 'needs parts and a rubric');
      for (const u of b.uses || []) if (!listed.includes(u)) err(aw, `uses names unknown activity ${u}`);
      for (const p of b.parts || []) if (!['calc', 'write', 'checklist'].includes(p.kind)) err(aw, `part ${p.id}: unknown kind ${p.kind}`);
      if (b.tutor && !/\{\{response\}\}/.test(b.tutor)) err(aw, 'tutor prompt must contain {{response}}');
    }
  }
}

// ---------- tracks
for (const f of fs.readdirSync(C('tracks')).filter(f => f.endsWith('.json'))) {
  const t = readJson(C('tracks/' + f));
  if (t.id + '.json' !== f) err('tracks/' + f, 'id does not match the file name');
  for (const e of t.modules) {
    if (!moduleIds.has(e.id)) err('tracks/' + f, `unknown module ${e.id}`);
    const a = e.activities;
    if (a !== 'all' && !(a && (Array.isArray(a.only) || Array.isArray(a.except)))) err('tracks/' + f, `${e.id}: activities must be "all", {only:[…]} or {except:[…]}`);
    for (const id of (a && (a.only || a.except)) || []) if (built[e.id] && !built[e.id].includes(id)) err('tracks/' + f, `${e.id}: unknown activity ${id}`);
  }
}

// ---------- the generated index must be current
if (!fs.existsSync(C('catalog.json')) || fs.readFileSync(C('catalog.json'), 'utf8').replace(/\r\n/g, '\n') !== catalogText()) err('catalog.json', 'out of date: run node tools/build-catalog.mjs');

if (errors.length) { console.error(errors.map(e => '✗ ' + e).join('\n')); console.error(`\n${errors.length} problem(s).`); process.exit(1); }
const n = Object.values(built).reduce((s, l) => s + l.length, 0);
console.log(`✓ Content is valid: ${Object.keys(built).length} module(s), ${n} activities, ${sources.size} sources, ${glossary.size} glossary terms.`);
