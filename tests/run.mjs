// Tests for the shared logic. Run: node tests/run.mjs
import { createRequire } from 'node:module';
import fs from 'node:fs';
import { C, readJson } from '../tools/build-catalog.mjs';
const WA = createRequire(import.meta.url)('../wa-lib.js');
let n = 0, bad = 0;
const eq = (name, got, want) => { n++; const ok = JSON.stringify(got) === JSON.stringify(want); if (!ok) { bad++; console.error(`✗ ${name}\n    got  ${JSON.stringify(got)}\n    want ${JSON.stringify(want)}`); } };
const throws = (name, fn) => { n++; try { fn(); bad++; console.error(`✗ ${name}: should have refused`); } catch (e) {} };

// formatting standard
eq('usd has commas', WA.fmt(1250000, 'usd'), '$1,250,000');
eq('negative usd uses a real minus sign', WA.fmt(-6800000, 'usd'), '\u2212$6,800,000');
eq('int has commas', WA.fmt(210000, 'int'), '210,000');
eq('millions', WA.fmt(9300000, 'usd0k'), '$9.3 million');
eq('under a million stays whole', WA.fmt(700000, 'usd0k'), '$700,000');
eq('pct1', WA.fmt(0.10941, 'pct1'), '10.9%');
eq('pct0', WA.fmt(0.5, 'pct0'), '50%');
eq('dec1', WA.fmt(62.317, 'dec1'), '62.3');
throws('unknown format', () => WA.fmt(1, 'money'));

// formulas
eq('precedence', WA.evalExpr('a - b * 0.5', { a: 10, b: 4 }), 8);
eq('parentheses', WA.evalExpr('(a + b) / c', { a: 1, b: 2, c: 4 }), 0.75);
eq('unary minus', WA.evalExpr('-a + 3', { a: 1 }), 2);
throws('unknown name', () => WA.evalExpr('a + zz', { a: 1 }));
throws('no code allowed', () => WA.evalExpr('alert(1)', {}));
throws('no property access', () => WA.evalExpr('a.b', { a: 1 }));
throws('divide by zero', () => WA.evalExpr('a / 0', { a: 1 }));

// tokens
eq('fill', WA.fill('Revenue {{r|usd}} from {{v}} visits', { r: 30000000, v: 210000 }), 'Revenue $30,000,000 from 210,000 visits');
eq('special tokens', WA.fill('X {{response}}', {}, { response: 'hi {{r|usd}}' }), 'X hi {{r|usd}}');
throws('unknown token', () => WA.fill('{{nope|usd}}', {}));

// markdown subset escapes HTML
eq('escapes html', WA.md('<b>x</b> **y**'), '<p>&lt;b&gt;x&lt;/b&gt; <b>y</b></p>');
eq('no javascript links', WA.md('[x](javascript:alert(1))').includes('<a '), false);
eq('list', WA.md('- a\n- b'), '<ul><li>a</li><li>b</li></ul>');

// reading typed answers
const P = WA.parseAnswer;
eq('plain', P('9300000', 'usd'), 9300000);
eq('with $ and commas', P('$9,300,000', 'usd'), 9300000);
eq('million', P('$9.3 million', 'usd'), 9300000);
eq('m', P('9.3m', 'usd'), 9300000);
eq('minus', P('-6,800,000', 'usd'), -6800000);
eq('real minus sign', P('\u2212$6,800,000', 'usd'), -6800000);
eq('accounting brackets', P('(6,800,000)', 'usd'), -6800000);
eq('percent sign', P('10.9%', 'pct1'), 0.109);
eq('percent without sign', P('10.9', 'pct1'), 0.109);
eq('percent as a fraction', P('0.109', 'pct1'), 0.109);
eq('blank', P('  ', 'usd'), null);
eq('words only', P('lots', 'usd'), null);
eq('accepts within tolerance', WA.answerOk(0.1094, { expected: 0.109, tolerance: 0.0005, format: 'pct1' }), true);
eq('rejects outside tolerance', WA.answerOk(0.12, { expected: 0.109, tolerance: 0.0005, format: 'pct1' }), false);
eq('rejects wrong dollars', WA.answerOk(9300001, { expected: 9300000, tolerance: 0, format: 'usd' }), false);

// review spacing: 1, 3, 7, 14, 30 days; a miss starts over; only calc, scenario, gap-check
let r = WA.recordRun(null, 'calc', 80, '2026-12-06', '0.1.0');
eq('first pass is due in 1 day', r.due, '2026-12-07');
r = WA.recordRun(r, 'calc', 90, '2026-12-07', '0.1.0'); eq('second pass: 3 days', r.due, '2026-12-10');
r = WA.recordRun(r, 'calc', 90, '2026-12-10', '0.1.0'); eq('third pass: 7 days', r.due, '2026-12-17');
r = WA.recordRun(r, 'calc', 90, '2026-12-17', '0.1.0'); eq('fourth pass: 14 days', r.due, '2026-12-31');
r = WA.recordRun(r, 'calc', 90, '2026-12-31', '0.1.0'); eq('fifth pass: 30 days', r.due, '2027-01-30');
r = WA.recordRun(r, 'calc', 90, '2027-01-30', '0.1.0'); eq('stays at 30 days', r.due, '2027-03-01');
eq('best and attempts kept', [r.best, r.attempts, r.first], [90, 6, '2026-12-06']);
r = WA.recordRun(r, 'calc', 50, '2027-03-01', '0.1.0'); eq('a miss starts over', [r.level, r.due], [0, '2027-03-01']);
eq('miss shows as again', WA.reviewStatus(r, '2027-03-01').status, 'again');
eq('not due yet', WA.reviewStatus({ due: '2026-12-10', level: 2 }, '2026-12-08').status, 'done');
eq('due on the day', WA.reviewStatus({ due: '2026-12-10', level: 2 }, '2026-12-10').status, 'due');
eq('never run', WA.reviewStatus(undefined, '2026-12-10').status, 'new');
eq('teach-back is not spaced', WA.recordRun(null, 'teach-back', 100, '2026-12-06', '0.1.0').due, undefined);
eq('concept is not spaced', WA.recordRun(null, 'concept', 100, '2026-12-06', '0.1.0').due, undefined);

// tracks
eq('all', WA.trackActivities({ activities: 'all' }, ['a', 'b', 'c']), ['a', 'b', 'c']);
eq('only keeps module order', WA.trackActivities({ activities: { only: ['c', 'a'] } }, ['a', 'b', 'c']), ['a', 'c']);
eq('except', WA.trackActivities({ activities: { except: ['b'] } }, ['a', 'b', 'c']), ['a', 'c']);

// the two figures the course keeps apart
const env = WA.caseEnv(readJson(C('case-fqhc/profile.json')));
const margin = WA.evalExpr('pharmacyRevenue - (inHouseDrugCost + contractDrugCost) - inHouseOperatingCost - contractFees - tpaFees', env);
const savings = WA.evalExpr('(inHouseDrugCostNon340b + contractDrugCostNon340b) - (inHouseDrugCost + contractDrugCost)', env);
eq('net pharmacy margin', margin, 9300000);
eq('340B savings', savings, 7500000);
eq('savings are lower than the margin', savings < margin, true);
eq('loses money without the pharmacy', env.operatingMargin - margin < 0, true);

// the debt profile: headroom is real but tight, and a $3,000,000 pharmacy decline breaks coverage
{
  const marginY1 = WA.evalExpr('operatingMargin - (newBondInterest - interestExpense) - newDepreciation - (rampCost - rampRevenue)', env);
  const incomeY1 = marginY1 + env.depreciation + env.newDepreciation + env.newBondInterest;
  eq('first-year operating margin', marginY1, 350000);
  eq('first-year coverage', WA.fmt(incomeY1 / env.newDebtService, 'x2'), '2.86x');
  eq('room before the consultant threshold', incomeY1 - env.dscrCallIn * env.newDebtService, 2933200);
  eq('room before an event of default', Math.round(incomeY1 - env.dscrDefault * env.newDebtService), 3206416);
  eq('thresholds are 1.25x and 1.10x', [env.dscrCallIn, env.dscrDefault], [1.25, 1.1]);
  eq('a 3,000,000 pharmacy decline triggers the consultant call-in', (incomeY1 - 3000000) / env.newDebtService < env.dscrCallIn, true);
  eq('but is not an event of default', (incomeY1 - 3000000) / env.newDebtService >= env.dscrDefault, true);
  eq('a 2,500,000 decline does not', (incomeY1 - 2500000) / env.newDebtService >= env.dscrCallIn, true);
  const daily = (env.operatingExpenses - env.depreciation - env.interestExpense + env.newBondInterest + env.rampCost) / 365;
  eq('first-year days cash', WA.fmt(env.unrestrictedCash / daily, 'dec1'), '59.6');
  eq('days cash is above its minimum', env.unrestrictedCash / daily > env.daysCashMinimum, true);
  eq('ratio format', WA.fmt(1.2133, 'x2'), '1.21x');
  eq('ratio answer typed with an x', WA.parseAnswer('2.86x', 'x2'), 2.86);
  eq('practice label renders', WA.md('((practice)) A term.').includes('Typical market practice'), true);
}
// reimbursement: visits and revenue by payer tie to the totals the profile already had
{
  eq('visits by payer sum to total visits', env.medicaidVisits + env.medicareVisits + env.commercialVisits + env.selfPayVisits, env.totalVisits);
  eq('revenue by payer sums to patient services revenue', env.medicaidRevenue + env.medicareRevenue + env.commercialRevenue + env.selfPayCollections, env.patientServicesRevenue);
  eq('wraparound is the rate less the plan payment, per managed care visit', env.managedCareVisits * (env.medicaidPpsRate - env.planPaymentPerVisit), env.wraparoundPayments);
  eq('Medicaid pieces add up', env.planPayments + env.wraparoundPayments + env.ffsPayments, env.medicaidRevenue);
  eq('self-pay collections', env.selfPayCharges - env.slidingFeeDiscounts - env.selfPayUncollected, env.selfPayCollections);
  eq('cost per visit to the cent', WA.fmt(env.operatingExpenses / env.totalVisits, 'usd2'), '$404.76');
  eq('usd2 answer round-trips', WA.answerOk(WA.parseAnswer('$306.19', 'usd2'), { expected: 306.19, tolerance: 0.01, format: 'usd2' }), true);
  eq('typical label renders', WA.md('((typical)) States differ.').includes('Typical practice'), true);
}
for (const f of fs.readdirSync(C('modules/reimbursement/activities'))) {
  const act = JSON.parse(fs.readFileSync(C('modules/reimbursement/activities/' + f), 'utf8'));
  eq(f + ': declares a basis', ['rule', 'market-practice', 'mixed'].includes(act.basis), true);
  if (act.basis !== 'rule') eq(f + ': shows a practice label', /\(\((practice|typical)\)\)/.test(JSON.stringify(act.body)), true);
  eq(f + ': no Michigan rule', /michigan/i.test(JSON.stringify(act)), false);
}
// cost profile: the step-down must give back every dollar, and the figures the activities quote must hold
{
  const C6 = ['Medical', 'Dental', 'Bh', 'Pharmacy', 'Enabling', 'NonReimb'];
  const sqft = k => env['sqft' + k], users = k => env['users' + k], direct = k => env['direct' + k];
  eq('cost centers sum to operating expenses', C6.reduce((s, k) => s + direct(k), 0) + env.facilityCost + env.itCost + env.adminCost, env.operatingExpenses);
  eq('visits by service line sum to total visits', env.medicalVisits + env.dentalVisits + env.bhVisits, env.totalVisits);
  const sqftTotal = C6.reduce((s, k) => s + sqft(k), 0) + env.sqftIt + env.sqftAdmin;
  const facRate = env.facilityCost / sqftTotal;
  const usersTotal = C6.reduce((s, k) => s + users(k), 0) + env.usersAdmin;
  const itRate = (env.itCost + facRate * env.sqftIt) / usersTotal;
  const adminPool = env.adminCost + facRate * env.sqftAdmin + itRate * env.usersAdmin;
  const load = 1 + adminPool / (env.operatingExpenses - adminPool);
  const loaded = k => (direct(k) + facRate * sqft(k) + itRate * users(k)) * load;
  eq('facility rate', facRate, 32.5);
  eq('IT rate', itRate, 5000);
  eq('administration pool', adminPool, 9920000);
  eq('step-down returns every dollar', Math.round(C6.reduce((s, k) => s + loaded(k), 0)), env.operatingExpenses);
  eq('medical per visit', WA.fmt(loaded('Medical') / env.medicalVisits, 'usd2'), '$265.86');
  eq('dental per visit', WA.fmt(loaded('Dental') / env.dentalVisits, 'usd2'), '$268.09');
  eq('behavioral health per visit', WA.fmt(loaded('Bh') / env.bhVisits, 'usd2'), '$234.44');
  eq('Medicare coinsurance pieces sum to the Encounter figure', env.coinsSecondPayers + env.coinsSlidingFee + env.coinsCollected + env.coinsUncollected, env.medicareVisits * env.medicarePpsRate * 0.2);
  eq('bad debt reimbursement', (env.coinsDocumented + env.coinsIndigent) * env.badDebtShare, 208000);
  eq('indigence determinations fit inside the sliding fee discounts', env.coinsIndigent <= env.coinsSlidingFee, true);
  const drug = env.inHouseDrugCost + env.contractDrugCost, acc = k => direct(k) + facRate * sqft(k) + itRate * users(k);
  const rate = adminPool / (env.operatingExpenses - adminPool), rateEx = adminPool / (env.operatingExpenses - adminPool - drug);
  eq('administration on pharmacy, drug costs in the base', Math.round(acc('Pharmacy') * rate), 2819563);
  eq('administration on pharmacy, drug costs out', Math.round((acc('Pharmacy') - drug) * rateEx), 1262956);
  eq('drug costs out: every dollar still lands', Math.round(C6.reduce((s, k) => s + acc(k) + (acc(k) - (k === 'Pharmacy' ? drug : 0)) * rateEx, 0)), env.operatingExpenses);
  eq('medical per visit, drug costs out', WA.fmt(acc('Medical') * (1 + rateEx) / env.medicalVisits, 'usd2'), '$272.66');
  eq('dental per visit, drug costs out', WA.fmt(acc('Dental') * (1 + rateEx) / env.dentalVisits, 'usd2'), '$274.95');
  eq('behavioral health per visit, drug costs out', WA.fmt(acc('Bh') * (1 + rateEx) / env.bhVisits, 'usd2'), '$240.44');
  eq('judgment label renders', WA.md('((judgment)) x').includes('Accounting judgment'), true);
}
for (const f of fs.readdirSync(C('modules/cost-reports/activities'))) {
  const act = JSON.parse(fs.readFileSync(C('modules/cost-reports/activities/' + f), 'utf8'));
  eq(f + ': declares a basis', ['rule', 'market-practice', 'mixed'].includes(act.basis), true);
  if (act.basis !== 'rule') eq(f + ': shows a practice label', /\(\((practice|typical|judgment)\)\)/.test(JSON.stringify(act.body)), true);
  eq(f + ': no Michigan rule', /michigan/i.test(JSON.stringify(act)), false);
}
// new site and value-based examples: the Strategy figures must tie to what Covenant, Encounter and The Spread already use
{
  const V = env.siteMedicaidVisits + env.siteMedicareVisits + env.siteCommercialVisits + env.siteSelfPayVisits;
  const spv = env.selfPayCollections / env.selfPayVisits;
  const rev = env.siteMedicaidVisits * env.medicaidPpsRate + env.siteMedicareVisits * env.medicarePpsRate + env.siteCommercialVisits * env.commercialPayment + env.siteSelfPayVisits * spv;
  eq('new site: established revenue from its payer mix', Math.round(rev), env.matureRevenue);
  const per = env.matureRevenue / V, r = n => Math.round(per * n);
  eq('new site: year 1 revenue', r(env.siteVisitsY1), env.rampRevenue);
  eq('new site: year 2 revenue', r(env.siteVisitsY2), 3000000);
  eq('new site: year 3 revenue', r(env.siteVisitsY3), 4000000);
  const op = [env.rampRevenue - env.rampCost, 3000000 - env.siteCostY2, 4000000 - env.siteCostY3, env.matureRevenue - env.matureCost, env.matureRevenue - env.matureCost];
  eq('new site: operating results by year', op.join(','), '-900000,-400000,300000,500000,500000');
  eq('new site: operating losses earned back by the end of year 5', op.reduce((s, x) => s + x, 0), 0);
  const direct = env.useBuilding + env.useRenovation, refi = env.useRefinanceBond + env.useRepayLoc, shared = env.reserveFund + env.useIssuance;
  const share = direct / (direct + refi);
  const buildingInterest = (direct + share * shared) * env.newBondRate;
  const refiAdded = (refi + (1 - share) * shared) * env.newBondRate - env.interestExpense;
  eq('new bond: uses add up to the amount borrowed', direct + refi + shared, env.newBondPar);
  eq('new site: interest on the building\'s share of the bond', Math.round(buildingInterest), 660377);
  eq('refinancing: added interest, not charged to the site', Math.round(refiAdded), 129623);
  eq('building interest plus refinancing equals the whole rise in interest', Math.round(buildingInterest + refiAdded), env.newBondInterest - env.interestExpense);
  const capital = env.newDepreciation + buildingInterest;
  eq('new site: capital cost a year', Math.round(capital), 1120377);
  eq('new site: short of its building on visit revenue alone', Math.round(capital - op[4]), 620377);
  const rx = (env.pharmacyRevenue - env.directPharmacy) / env.totalVisits;
  eq('new site: year 3 with everything counted', Math.round(op[2] - capital + rx * env.siteVisitsY3), 230080);
  eq('new site: year 2 with everything counted is still negative', op[1] - capital + rx * env.siteVisitsY2 < 0, true);
  eq('new site: year 5 with everything counted', Math.round(op[4] - capital + rx * V), 561387);
  eq('new site: year 5 at half the pharmacy margin', Math.round(op[4] - capital + 0.5 * rx * V), -29495);
  eq('new site: share of the pharmacy margin needed', WA.fmt((capital - op[4]) / (rx * V), 'pct1'), '52.5%');
  eq('net pharmacy margin without 340B savings', env.pharmacyRevenue - env.directPharmacy - 7500000, 1800000);
  eq('new site: revenue per visit', WA.fmt(per, 'usd2'), '$168.63');
  const avail = (env.operatingMargin - (env.newBondInterest - env.interestExpense) - env.newDepreciation - env.holdingCost) + env.depreciation + env.newDepreciation + env.newBondInterest;
  eq('waiting a year: coverage', WA.fmt(avail / env.newDebtService, 'x2'), '3.19x');
  eq('shared savings to Kestrel Bay', (env.acoBenchmark - env.acoActual) * env.acoBeneficiaries * env.acoSharingRate * env.acoKbShare, 792000);
  eq('capitation plus supplemental payment equals the per-visit amount', env.capPmpm * env.capMembers * 12 + (env.capMembers * env.medicaidVisitsPerPatient * env.medicaidPpsRate - env.capPmpm * env.capMembers * 12), 8208000);
}
for (const f of fs.readdirSync(C('modules/strategy/activities'))) {
  const act = JSON.parse(fs.readFileSync(C('modules/strategy/activities/' + f), 'utf8'));
  eq(f + ': declares a basis', ['rule', 'market-practice', 'mixed'].includes(act.basis), true);
  if (act.basis !== 'rule') eq(f + ': shows a practice label', /\(\((practice|typical|judgment)\)\)/.test(JSON.stringify(act.body)), true);
  eq(f + ': no Michigan rule', /michigan/i.test(JSON.stringify(act)), false);
}
// governance: the board, the reserve and the audit figures must tie to the rest of the profile, and Covenant's days cash must not move
{
  eq('board: members sum', env.boardPatients + env.boardNonPatients, env.boardMembers);
  eq('board: patient share', WA.fmt(env.boardPatients / env.boardMembers, 'pct1'), '60.0%');
  eq('board: three patient vacancies leave exactly half', (env.boardPatients - 3) / (env.boardMembers - 3), 0.5);
  eq('board: health care income limit', env.boardNonPatients / 2, 3);
  const daily = (env.operatingExpenses - env.depreciation) / 365;
  const dailyNew = (env.operatingExpenses - env.depreciation - env.interestExpense + env.newBondInterest + env.rampCost) / 365;
  eq('reserve: days cash today is unchanged by the designation', WA.fmt(env.unrestrictedCash / daily, 'dec1'), '62.3');
  eq('reserve: target in dollars', Math.round(env.reserveTargetDays * daily), 6739726);
  eq('reserve: gap to target', Math.round(env.reserveTargetDays * daily - env.boardDesignated), 739726);
  eq('reserve: days in the reserve', WA.fmt(env.boardDesignated / daily, 'dec1'), '26.7');
  eq('reserve: working cash in days', WA.fmt((env.unrestrictedCash - env.boardDesignated) / daily, 'dec1'), '35.6');
  eq('reserve: covenant days cash still matches Covenant', WA.fmt(env.unrestrictedCash / dailyNew, 'dec1'), '59.6');
  eq('reserve: covenant headroom still matches Covenant', Math.round(env.unrestrictedCash - env.daysCashMinimum * dailyNew), 3435479);
  eq('reserve: days cash if designated funds were excluded', WA.fmt((env.unrestrictedCash - env.boardDesignated) / dailyNew, 'dec1'), '34.1');
  eq('reserve: days cash after the request is spent', WA.fmt((env.unrestrictedCash - env.reserveRequest) / dailyNew, 'dec1'), '57.9');
  eq('reserve: headroom after the request is spent', Math.round(env.unrestrictedCash - env.reserveRequest - env.daysCashMinimum * dailyNew), 3035479);
  eq('reserve: monthly rebuilding', Math.round(env.reserveRequest / env.reserveReplenishMonths), 16667);
  eq('delegation: the request is above the CEO unbudgeted limit', env.reserveRequest > env.doaCeoUnbudgeted, true);
  eq('gift: restricted cash left if the gift paid for the request', env.donorRestricted - env.reserveRequest, 500000);
  eq('gift: the request scenario starts at the gift question', readJson(C('modules/governance/activities/reserve-request.json')).body.start, 'g1');
  eq('audit: federal awards expended', env.section330Grant + env.otherFederal, 13000000);
  eq('audit: 40 percent coverage', 0.4 * (env.section330Grant + env.otherFederal), 5200000);
  eq('audit: Section 330 share', WA.fmt(env.section330Grant / (env.section330Grant + env.otherFederal), 'pct1'), '73.1%');
}
for (const f of fs.readdirSync(C('modules/governance/activities'))) {
  const act = JSON.parse(fs.readFileSync(C('modules/governance/activities/' + f), 'utf8'));
  eq(f + ': declares a basis', ['rule', 'market-practice', 'mixed'].includes(act.basis), true);
  if (act.basis !== 'rule') eq(f + ': shows a practice label', /\(\((practice|typical|judgment)\)\)/.test(JSON.stringify(act.body)), true);
  eq(f + ': no Michigan rule', /michigan/i.test(JSON.stringify(act)), false);
}
// compliance: the overpayment, exclusion and breach figures must tie to Encounter's rates and to each other
{
  const claims = env.nurseClaimsPerMonth * env.nurseMonths, over = claims * env.medicarePaidShare * env.medicarePpsRate;
  eq('overpayment: claims', claims, 1120);
  eq('overpayment: paid per claim', env.medicarePaidShare * env.medicarePpsRate, 168);
  eq('overpayment: amount', over, 188160);
  eq('overpayment: coinsurance billed', Math.round(claims * (1 - env.medicarePaidShare) * env.medicarePpsRate), 47040);
  eq('overpayment: paid share matches the coinsurance in Step-Down', Math.round((1 - env.medicarePaidShare) * env.medicareRevenue), 2041200);
  eq('overpayment: six years of the pattern', 72 * env.nurseClaimsPerMonth * env.medicarePaidShare * env.medicarePpsRate, 483840);
  eq('overpayment: illustration of treble damages plus minimum penalties', 3 * over + claims * 14308, 16589440);
  const cost = env.excludedMonths * env.excludedMonthlyCost, share = (env.medicareRevenue + env.medicaidRevenue) / env.patientServicesRevenue;
  eq('exclusion: names screened a year', (env.screenedPeople + env.screenedVendors) * 12, 12720);
  eq('exclusion: cost of the clerk', cost, 67200);
  eq('exclusion: federal share', WA.fmt(share, 'pct1'), '80.9%');
  eq('exclusion: single damages', Math.round(cost * share), 54337);
  eq('exclusion: settlement estimate', Math.round(1.5 * cost * share), 81505);
  eq('exclusion: assessment ceiling', 3 * cost, 201600);
  eq('breach: people affected', env.breachHomeState + env.breachOtherA + env.breachOtherB, 2300);
  eq('breach: days left', 60 - env.breachEarlyNoticeDays - env.breachAssessmentDays, 33);
  eq('breach: small breach report', 365 - env.smallBreachDay + 60, 175);
  eq('capstone: known cost', Math.round(over + claims * (1 - env.medicarePaidShare) * env.medicarePpsRate + 1.5 * cost * share), 316705);
}
for (const f of fs.readdirSync(C('modules/compliance/activities'))) {
  const act = JSON.parse(fs.readFileSync(C('modules/compliance/activities/' + f), 'utf8'));
  eq(f + ': declares a basis', ['rule', 'market-practice', 'mixed'].includes(act.basis), true);
  if (act.basis !== 'rule') eq(f + ': shows a practice label', /\(\((practice|typical|judgment)\)\)/.test(JSON.stringify(act.body)), true);
  eq(f + ': no Michigan rule', /michigan/i.test(JSON.stringify(act)), false);
}
// foundations: the revenue mix, the patient and visit counts and the service area must tie to the profile
{
  eq('foundations: grant share', WA.fmt(env.section330Grant / env.totalRevenue, 'pct1'), '10.9%');
  eq('foundations: earned share', WA.fmt((env.patientServicesRevenue + env.pharmacyRevenue) / env.totalRevenue, 'pct1'), '77.7%');
  eq('foundations: grant per patient', WA.fmt(env.section330Grant / env.totalPatients, 'usd2'), '$158.33');
  eq('foundations: loss without the grant', env.section330Grant - env.operatingMargin, 7000000);
  eq('foundations: federal share', WA.fmt((env.section330Grant + env.otherFederal) / env.totalRevenue, 'pct1'), '14.9%');
  eq('foundations: loss without the pharmacy matches The Spread', env.pharmacyRevenue - env.inHouseDrugCost - env.contractDrugCost - env.inHouseOperatingCost - env.contractFees - env.tpaFees - env.operatingMargin, 6800000);
  eq('foundations: revenue lines add up', env.patientServicesRevenue + env.pharmacyRevenue + env.section330Grant + env.otherGrants + env.otherRevenue, env.totalRevenue);
  eq('foundations: visits per patient', env.totalVisits / env.totalPatients, 3.5);
  eq('foundations: patients by category', env.medicalPatients + env.dentalPatients + env.bhPatients, 72400);
  eq('foundations: overlap', env.medicalPatients + env.dentalPatients + env.bhPatients - env.totalPatients, 12400);
  eq('foundations: dental visits per dental patient', env.dentalVisits / env.dentalPatients, 2.5);
  eq('foundations: medical share of patients', WA.fmt(env.medicalPatients / env.totalPatients, 'pct1'), '86.7%');
  eq('foundations: patients living in the area', env.patientsInArea / env.totalPatients, 0.85);
  eq('foundations: share of all residents', WA.fmt(env.patientsInArea / env.areaPopulation, 'pct1'), '20.4%');
  eq('foundations: share of low-income residents', env.lowIncomePatientsInArea / env.areaLowIncome, 0.42);
  eq('foundations: low-income residents not reached', env.areaLowIncome - env.lowIncomePatientsInArea, 52200);
  eq('foundations: visits to reach half of them', (env.areaLowIncome - env.lowIncomePatientsInArea) / 2 * env.totalVisits / env.totalPatients, 91350);
  eq('foundations: sites', env.medicalSites + env.dentalSites + env.schoolSites, env.totalSites);
}
for (const f of fs.readdirSync(C('modules/fqhc-foundations/activities'))) {
  const act = JSON.parse(fs.readFileSync(C('modules/fqhc-foundations/activities/' + f), 'utf8'));
  eq(f + ': declares a basis', ['rule', 'market-practice', 'mixed'].includes(act.basis), true);
  if (act.basis !== 'rule') eq(f + ': shows a practice label', /\(\((practice|typical|judgment)\)\)/.test(JSON.stringify(act.body)), true);
  eq(f + ': no Michigan rule', /michigan/i.test(JSON.stringify(act)), false);
}
// grants: the awards, the indirect charge, the cash figures and the program income must tie to the profile
{
  const mtdc = env.rwSalaries + env.rwSupplies + env.rwTravel + env.rwServices + 50000;
  const fed = env.section330Grant + env.otherFederal;
  eq('grants: awards add up', env.rwAward + env.schoolAward + env.stateAward + env.localAward + env.foundationAward, env.otherGrants);
  eq('grants: federal awards add up', env.rwAward + env.schoolAward, env.otherFederal);
  eq('grants: federal awards expended', env.section330Grant + env.rwAward + env.schoolAward, 13000000);
  eq('grants: federal share of other grants', WA.fmt((env.rwAward + env.schoolAward) / env.otherGrants, 'pct1'), '43.8%');
  eq('grants: modified total direct costs', mtdc, 1100000);
  eq('grants: de minimis amount', 0.15 * mtdc, 165000);
  eq('grants: illustrative negotiated amount', Math.round(env.illustrativeRate * mtdc), 242000);
  eq('grants: administrative cap', 0.10 * env.rwAward, 150000);
  eq('grants: room for indirect', 0.10 * env.rwAward - env.rwDirectAdmin, env.rwIndirectCharged);
  eq('grants: unrecovered', 0.15 * mtdc - env.rwIndirectCharged, 45000);
  eq('grants: base without laboratory services', mtdc - env.rwServices, 1040000);
  eq('grants: the cap still binds without them', 0.15 * (mtdc - env.rwServices) > env.rwIndirectCharged, true);
  eq('grants: unrecovered without them', 0.15 * (mtdc - env.rwServices) - env.rwIndirectCharged, 36000);
  eq('grants: Ryan White budget adds up', env.rwSalaries + env.rwSupplies + env.rwTravel + env.rwServices + env.rwSubaward + env.rwEquipment + env.rwRent + env.rwIndirectCharged, env.rwAward);
  eq('grants: school-based budget adds up', env.schoolDirect + env.schoolIndirect, env.schoolAward);
  eq('grants: school-based indirect', 0.15 * env.schoolMtdc, env.schoolIndirect);
  eq('grants: federal spending per day', WA.fmt(fed / 365, 'usd'), '$35,616');
  eq('grants: cash held early', WA.fmt(fed / 365 * env.drawLeadDays, 'usd'), '$356,164');
  eq('grants: interest', WA.fmt(fed / 365 * env.drawLeadDays * env.depositRate, 'usd'), '$10,685');
  eq('grants: interest to return', WA.fmt(fed / 365 * env.drawLeadDays * env.depositRate - 500, 'usd'), '$10,185');
  eq('grants: cash tied up under reimbursement', WA.fmt(fed / 365 * env.reimbursementLagDays, 'usd'), '$1,068,493');
  eq('grants: days cash tied up', WA.fmt(fed / 365 * env.reimbursementLagDays / ((env.operatingExpenses - env.depreciation) / 365), 'dec1'), '4.8');
  eq('grants: days cash after', WA.fmt((env.unrestrictedCash - fed / 365 * env.reimbursementLagDays) / ((env.operatingExpenses - env.depreciation) / 365), 'dec1'), '57.6');
  eq('grants: program income added', env.rwAward + env.rwProgramIncome, 1920000);
  eq('grants: program income deducted', env.rwAward - env.rwProgramIncome, 1080000);
  eq('grants: nongrant funds', env.totalRevenue - env.section330Grant, 78000000);
  eq('grants: nongrant share', WA.fmt((env.totalRevenue - env.section330Grant) / env.totalRevenue, 'pct1'), '89.1%');
  eq('grants: earned revenue to grant', WA.fmt((env.patientServicesRevenue + env.pharmacyRevenue) / env.section330Grant, 'x2'), '7.16x');
  eq('grants: clients with coverage', env.rwClientsCovered / env.rwClients, 0.8);
  eq('grants: shared position by budget', [env.budgetShareSchool, env.budgetShareState, env.budgetShareCenter].map(s => Math.round(s * env.sharedSalary)).join(), '60000,36000,24000');
  eq('grants: shared position by records', [env.actualShareSchool, env.actualShareState, env.actualShareCenter].map(s => Math.round(s * env.sharedSalary)).join(), '54000,36000,30000');
  eq('grants: wrong award total', env.wrongMonthly * env.wrongMonths, 84000);
  eq('grants: wrong award, own funds', env.wrongMonthly * env.wrongMonths - env.schoolBudgetLeft, 34000);
}
for (const f of fs.readdirSync(C('modules/grants/activities'))) {
  const act = JSON.parse(fs.readFileSync(C('modules/grants/activities/' + f), 'utf8'));
  eq(f + ': declares a basis', ['rule', 'market-practice', 'mixed'].includes(act.basis), true);
  if (act.basis !== 'rule') eq(f + ': shows a practice label', /\(\((practice|typical|judgment)\)\)/.test(JSON.stringify(act.body)), true);
  eq(f + ': no Michigan rule', /michigan/i.test(JSON.stringify(act)), false);
}
// finance team: headcount, cost, the salary limit, the pay comparison and the forecast must tie to the profile
{
  const LIMIT = 228000;
  const salaries = env.cfoSalary + env.controllerSalary + env.accountingSalaries + env.grantsSalaries + env.payrollSalaries + env.rcDirectorSalary + env.rcSalaries + env.analyticsSalaries;
  const cost = salaries * (1 + env.financeFringeRate) + env.financeOtherCosts;
  const perAcct = env.accountingSalaries / env.accountingStaff * (1 + env.financeFringeRate);
  const income = env.operatingMargin + env.rampRevenue - env.rampCost + env.depreciation + env.interestExpense;
  eq('finance team: headcount', 1 + 1 + env.accountingStaff + env.grantsStaff + env.payrollStaff + 1 + env.rcStaff + env.analyticsStaff, 29);
  eq('finance team: reports to the controller', env.accountingStaff + env.grantsStaff + env.payrollStaff, 8);
  eq('finance team: salaries', salaries, 2170000);
  eq('finance team: pay with fringe', Math.round(salaries * (1 + env.financeFringeRate)), 2712500);
  eq('finance team: total cost', Math.round(cost), 3200000);
  eq('finance team: inside administration', cost <= env.adminCost, true);
  eq('finance team: share of operating expenses', WA.fmt(cost / env.operatingExpenses, 'pct1'), '3.8%');
  eq('finance team: share of administration', WA.fmt(cost / env.adminCost, 'pct1'), '35.6%');
  eq('finance team: cost per invoice', WA.fmt(perAcct * env.apStaff / env.invoices, 'usd2'), '$4.86');
  eq('finance team: cost to collect', WA.fmt((env.rcDirectorSalary + env.rcSalaries) * (1 + env.financeFringeRate) / env.patientServicesRevenue, 'pct1'), '3.3%');
  eq('finance team: people needed after automation', WA.fmt(env.apStaff * (1 - env.apTimeSaved), 'dec1'), '1.2');
  eq('finance team: net saving on paper', Math.round(env.apStaff * env.apTimeSaved * perAcct - env.apSoftwareCost), 10000);
  eq('salary limit: chief executive, no limit', env.ceoSalary * env.ceoGrantEffort, 165000);
  eq('salary limit: chief executive, at the limit', LIMIT * env.ceoGrantEffort, 114000);
  eq('salary limit: chief executive, moved off the grant', (env.ceoSalary - LIMIT) * env.ceoGrantEffort, 51000);
  eq('salary limit: CFO, moved off the grant', (env.cfoSalary - LIMIT) * env.cfoGrantEffort, 4800);
  eq('salary limit: psychiatrist full-time rate', env.psychPay / env.psychFte, 260000);
  eq('salary limit: psychiatrist, at the limit', LIMIT * env.psychFte, 114000);
  eq('salary limit: total moved', (env.ceoSalary - LIMIT) * env.ceoGrantEffort + (env.cfoSalary - LIMIT) * env.cfoGrantEffort + env.psychPay - LIMIT * env.psychFte, 71800);
  eq('salary limit: executives only', (env.ceoSalary - LIMIT) * env.ceoGrantEffort + (env.cfoSalary - LIMIT) * env.cfoGrantEffort, 55800);
  eq('pay: chief executive total', env.ceoSalary + env.ceoOtherComp, 375000);
  eq('pay: against the median', WA.fmt((env.ceoSalary + env.ceoOtherComp) / env.compMedian, 'pct1'), '107.1%');
  eq('pay: after the raise', Math.round(env.ceoSalary * (1 + env.proposedRaise) + env.ceoOtherComp), 414600);
  eq('pay: above the range', Math.round(env.ceoSalary * (1 + env.proposedRaise) + env.ceoOtherComp - env.compHigh), 4600);
  eq('pay: taxes in the illustration', [0.25, 2, 0.1].map(r => Math.round(r * env.excessIllustration)).join(), '10000,80000,4000');
  eq('key person: unwritten tasks', env.controllerOnly - env.controllerDocumented, 7);
  eq('key person: share of the year-end list', WA.fmt((env.controllerOnly - env.controllerDocumented) / env.closeTasks, 'pct1'), '17.5%');
  eq('forecast: budgeted coverage', WA.fmt(income / env.newDebtService, 'x2'), '2.86x');
  eq('forecast: coverage on the base case', WA.fmt((income - 3000000) / env.newDebtService, 'x2'), '1.21x');
  eq('forecast: coverage on the softened case', WA.fmt((income - env.softenedFall) / env.newDebtService, 'x2'), '2.04x');
  eq('forecast: base case is a call-in, not a default', (income - 3000000) / env.newDebtService < env.dscrCallIn && (income - 3000000) / env.newDebtService > env.dscrDefault, true);
}
for (const f of fs.readdirSync(C('modules/cfo-leadership/activities'))) {
  const act = JSON.parse(fs.readFileSync(C('modules/cfo-leadership/activities/' + f), 'utf8'));
  eq(f + ': declares a basis', ['rule', 'market-practice', 'mixed'].includes(act.basis), true);
  if (act.basis !== 'rule') eq(f + ': shows a practice label', /\(\((practice|typical|judgment)\)\)/.test(JSON.stringify(act.body)), true);
  eq(f + ': no Michigan rule', /michigan/i.test(JSON.stringify(act)), false);
}
// every Covenant activity declares its basis, and market practice is always labeled
for (const f of fs.readdirSync(C('modules/capital-debt/activities'))) {
  const act = JSON.parse(fs.readFileSync(C('modules/capital-debt/activities/' + f), 'utf8'));
  eq(f + ': declares a basis', ['rule', 'market-practice', 'mixed'].includes(act.basis), true);
  if (act.basis !== 'rule') eq(f + ': shows the market-practice label', JSON.stringify(act.body).includes('((practice))'), true);
}
// no activity may call the margin "340B margin" or mark itself verified
for (const f of fs.readdirSync(C('modules/340b/activities'))) {
  const t = fs.readFileSync(C('modules/340b/activities/' + f), 'utf8');
  eq(f + ': no "340B margin"', /340B (net )?margin|net 340B/i.test(t), false);
  // Only the owner verifies. A verified activity must match an owner approval recorded in docs/VERIFY.md for that date.
  const act = JSON.parse(t);
  if (act.status === 'verified') {
    const log = fs.readFileSync(new URL('../docs/VERIFY.md', import.meta.url), 'utf8');
    eq(f + ': verified date matches an owner approval in docs/VERIFY.md', log.includes('marked `verified` by the owner on ' + act.lastVerified), true);
  }
}
// the shared core must be the unchanged Preconnect file: its header hash must match its body
{
  const core = fs.readFileSync(new URL('../preconnect-core.js', import.meta.url), 'utf8');
  const first = core.split('\n')[0], body = core.slice(first.length + 1);
  const stamped = (first.match(/sha256:([0-9a-f]{64})/) || [])[1];
  const { createHash } = await import('node:crypto');
  eq('core is byte-for-byte the Preconnect file (header hash matches body)', createHash('sha256').update(body, 'utf8').digest('hex'), stamped);
  eq('core has Unix line endings', core.includes(String.fromCharCode(13)), false);
}
console.log(bad ? `\n${bad} of ${n} checks failed.` : `✓ ${n} checks passed.`);
process.exit(bad ? 1 : 0);
