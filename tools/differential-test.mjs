// Standalone three-way differential, property/metamorphic, mutation, and storage-migration test suite (R236).
// Run: node tools/differential-test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const legacy = require('./oracles/legacy-claim-engine.baseline.cjs');
const current = require('../claim-engine.js');
const oracleDoc = JSON.parse(readFileSync(new URL('./oracles/index.json', import.meta.url), 'utf8'));

// Independent statutory formula transcribed directly from docs/LAW-SPEC.md & UK CAA / EU261 tables.
// Intentionally shares zero code with legacy or calculator-kit runtime.
function independentOracle(input) {
  const regime = input.regime === 'eu261' ? 'eu261' : 'uk261';
  const scope = input.scope || 'depart_covered';
  const disruption = input.disruption === 'cancel' ? 'cancel' : 'delay';
  const delayBand = input.delayBand || '4plus';
  const cancelNotice = input.cancelNotice || 'under7';
  const cancelReroute = input.cancelReroute || 'full';
  const reason = input.reason || 'airline';
  const pax = Math.max(1, Math.min(9, Number.parseInt(input.passengers ?? 1, 10) || 1));
  const km = Number(input.distanceKm) > 0 ? Math.round(Number(input.distanceKm)) : 0;
  const intra = Boolean(input.intraUkOrEea);

  let band = input.distanceBand || 'long';
  if (km > 0) {
    if (km <= 1500) band = 'short';
    else if (km <= 3500 || intra) band = 'medium';
    else band = 'long';
  }

  const table = regime === 'uk261' ? { short: 220, medium: 350, long: 520 } : { short: 250, medium: 400, long: 600 };
  const basePerPerson = table[band];
  let statusCode = 'eligible_full';
  if (scope === 'arrive_non_covered') statusCode = 'ineligible_scope';
  else if (reason === 'extraordinary') statusCode = 'ineligible_extraordinary';
  else if (disruption === 'delay') {
    if (delayBand === 'under3') statusCode = 'ineligible_delay';
    else if (delayBand === '3to4' && band === 'long') statusCode = 'eligible_half';
  } else {
    if (cancelNotice === '14plus') statusCode = 'ineligible_notice';
    else if (cancelReroute === 'exempt') statusCode = 'ineligible_reroute';
    else if (cancelReroute === 'half') statusCode = 'eligible_half';
  }
  const eligible = statusCode === 'eligible_full' || statusCode === 'eligible_half';
  const halfApplied = statusCode === 'eligible_half';
  const perPerson = !eligible ? 0 : (halfApplied ? basePerPerson / 2 : basePerPerson);
  const total = perPerson * pax;
  // Exact integer half-up rounding for 35% agency fee savings: floor((total * 35 + 50) / 100)
  const agencyFeeSaved = Number((BigInt(total) * 35n + 50n) / 100n);
  return { effectiveDistanceBand: band, statusCode, eligible, halfApplied, basePerPerson, perPerson, total, agencyFeeSaved };
}

function project(res) {
  return {
    effectiveDistanceBand: res.distanceBand ?? res.effectiveDistanceBand,
    statusCode: res.statusCode,
    eligible: res.eligible,
    halfApplied: res.halfApplied,
    basePerPerson: res.basePerPerson,
    perPerson: res.perPerson,
    total: res.total,
    agencyFeeSaved: res.agencyFeeSaved
  };
}

function runSuite() {
  // 1. Verify all declared independent JSON Oracle cases against calculator-kit raw engine
  for (const oc of oracleDoc.cases) {
    const res = current.evaluateRaw(oc.input);
    assert.equal(res.actionsAllowed, true, `Oracle ${oc.id} retracted: ${res.reason}`);
    for (const [k, want] of Object.entries(oc.expected)) {
      const gotRaw = res.snapshot.outputs[k];
      const got = typeof gotRaw === 'bigint' ? gotRaw.toString() : gotRaw;
      assert.deepEqual(got, want, `Oracle ${oc.id} mismatch on ${k}: got=${got}, want=${want}`);
    }
  }

  // 2. Build >= 1,900 deterministic three-way cases
  const cases = [];
  const regimes = ['uk261', 'eu261'];
  const scopes = ['depart_covered', 'arrive_covered_carrier', 'arrive_non_covered'];
  const delayBands = ['under3', '3to4', '4plus'];
  const cancelNotices = ['under7', '7to13', '14plus'];
  const cancelReroutes = ['full', 'half', 'exempt'];
  const distanceBands = ['short', 'medium', 'long'];
  const reasons = ['airline', 'unknown', 'extraordinary'];
  const paxList = [1, 2, 3];

  for (const regime of regimes) {
    for (const scope of scopes) {
      for (const distanceBand of distanceBands) {
        for (const reason of reasons) {
          for (const passengers of paxList) {
            for (const delayBand of delayBands) {
              cases.push({ regime, scope, disruption: 'delay', delayBand, distanceBand, reason, passengers });
            }
            for (const cancelNotice of cancelNotices) {
              for (const cancelReroute of cancelReroutes) {
                cases.push({ regime, scope, disruption: 'cancel', cancelNotice, cancelReroute, distanceBand, reason, passengers });
              }
            }
          }
        }
      }
    }
  }

  // Distance km boundary sweep (including Article 7(4) intra-UK/EEA > 3,500 km cap)
  const kmSamples = [1, 400, 1499, 1500, 1501, 2500, 3499, 3500, 3501, 3646, 5000, 5540, 20000];
  for (const distanceKm of kmSamples) {
    for (const intraUkOrEea of [false, true]) {
      for (const regime of regimes) {
        for (const delayBand of delayBands) {
          cases.push({ regime, scope: 'depart_covered', disruption: 'delay', delayBand, distanceKm, intraUkOrEea, reason: 'airline', passengers: 1 });
        }
      }
    }
  }

  // Run 3-way shadow diff: legacy x new kit x independent oracle
  let matched = 0;
  let legacyBugsFixed = 0;
  const fixedDetails = [];
  const regressions = [];
  const unresolved = [];

  for (let i = 0; i < cases.length; i++) {
    const inp = cases[i];
    // For legacy engine comparison on distanceKm cases, pass the Haversine/band classification legacy UI uses
    const legacyInp = inp.distanceKm
      ? { ...inp, distanceBand: inp.distanceKm <= 1500 ? 'short' : (inp.distanceKm <= 3500 || inp.intraUkOrEea ? 'medium' : 'long') }
      : inp;
    const lOut = project(legacy.calculateClaim(legacyInp));
    const nOut = project(current.calculateClaim(inp));
    const oOut = independentOracle(inp);

    const newEqOracle = JSON.stringify(nOut) === JSON.stringify(oOut);
    const legEqOracle = JSON.stringify(lOut) === JSON.stringify(oOut);
    const legEqNew = JSON.stringify(lOut) === JSON.stringify(nOut);

    if (newEqOracle && legEqOracle && legEqNew) {
      matched += 1;
    } else if (newEqOracle && !legEqOracle) {
      // Confirm ONLY IEEE-754 agencyFeeSaved float drift (330: 115->116, 350: 122->123)
      const diffKeys = Object.keys(nOut).filter(k => nOut[k] !== lOut[k]);
      assert.deepEqual(diffKeys, ['agencyFeeSaved'], `Unexpected legacy diff keys on case ${i}: ${diffKeys}`);
      assert.ok((nOut.total === 330 && lOut.agencyFeeSaved === 115 && nOut.agencyFeeSaved === 116) ||
        (nOut.total === 350 && lOut.agencyFeeSaved === 122 && nOut.agencyFeeSaved === 123),
      `Unexpected float diff: ${JSON.stringify({ lOut, nOut })}`);
      legacyBugsFixed += 1;
      fixedDetails.push({ total: nOut.total, legacy: lOut.agencyFeeSaved, exact: nOut.agencyFeeSaved });
    } else if (legEqOracle && !newEqOracle) {
      regressions.push({ i, inp, lOut, nOut, oOut });
    } else {
      unresolved.push({ i, inp, lOut, nOut, oOut });
    }

    // 3. Property & Metamorphic invariants
    assert.equal(nOut.total, nOut.perPerson * Math.max(1, Math.min(9, inp.passengers)));
    if (!nOut.eligible) {
      assert.equal(nOut.perPerson, 0);
      assert.equal(nOut.total, 0);
      assert.equal(nOut.agencyFeeSaved, 0);
    }
    assert.equal(nOut.agencyFeeSaved, Number((BigInt(nOut.total) * 35n + 50n) / 100n));
  }

  assert.equal(regressions.length, 0, `Regressions: ${JSON.stringify(regressions.slice(0, 3))}`);
  assert.equal(unresolved.length, 0, `Unresolved: ${JSON.stringify(unresolved.slice(0, 3))}`);

  // Metamorphic check: passenger scaling & EU261 >= UK261 for eligible identical inputs
  for (const distanceBand of distanceBands) {
    const uk1 = current.calculateClaim({ regime: 'uk261', distanceBand, delayBand: '4plus', passengers: 1 });
    const uk4 = current.calculateClaim({ regime: 'uk261', distanceBand, delayBand: '4plus', passengers: 4 });
    const eu1 = current.calculateClaim({ regime: 'eu261', distanceBand, delayBand: '4plus', passengers: 1 });
    assert.equal(uk4.total, uk1.total * 4);
    assert.ok(eu1.total > uk1.total);
  }

  // Airport Haversine parity across all intra-UK/EEA > 3,500 km routes
  const codes = Object.keys(current.AIRPORTS);
  let intraChecked = 0;
  for (let i = 0; i < codes.length; i++) {
    for (let j = i + 1; j < codes.length; j++) {
      const h = current.haversineKm(codes[i], codes[j]);
      if (h && h.km > 3500 && h.intraUkOrEea) {
        const res = current.calculateClaim({ regime: 'uk261', distanceKm: h.km, intraUkOrEea: h.intraUkOrEea, delayBand: '4plus', passengers: 1 });
        assert.equal(res.distanceBand, 'medium', `${codes[i]}-${codes[j]} should cap at medium`);
        assert.equal(res.total, 350);
        intraChecked += 1;
      }
    }
  }
  assert.ok(intraChecked >= 50, `Expected >= 50 intra-UK/EEA >3500km routes, got ${intraChecked}`);

  // 4. Raw engine invalid input retraction checks (0, 10, -1, 25001, abc)
  for (const bad of [{ passengers: '0' }, { passengers: '10' }, { passengers: 'abc' }, { distanceKm: '-1' }, { distanceKm: '25001' }, { distanceKm: '12.5' }]) {
    const r = current.evaluateRaw({ regime: 'uk261', distanceBand: 'long', delayBand: '4plus', passengers: '1', ...bad });
    assert.equal(r.actionsAllowed, false, `Expected retraction for ${JSON.stringify(bad)}`);
    assert.equal(r.snapshot, null);
  }

  // 5. Deliberate mutation suite (6 fault classes — every mutant MUST be caught!)
  const mutationsCaught = [];
  const checkOracleMatches = fn => {
    const s1 = fn({ regime: 'uk261', distanceKm: 1500, delayBand: '4plus', passengers: 1 });
    const s2 = fn({ regime: 'uk261', distanceKm: 3500, delayBand: '4plus', passengers: 1 });
    const s3 = fn({ regime: 'uk261', distanceKm: 5000, delayBand: '4plus', reason: 'extraordinary', passengers: 1 });
    const s4 = fn({ regime: 'uk261', scope: 'arrive_non_covered', distanceKm: 5000, delayBand: '4plus', passengers: 1 });
    const s5 = fn({ regime: 'uk261', distanceKm: 2500, delayBand: '4plus', passengers: 1 });
    assert.equal(s1.total, 220, 'M-1500');
    assert.equal(s2.total, 350, 'M-3500');
    assert.equal(s3.total, 0, 'M-extraordinary');
    assert.equal(s4.total, 0, 'M-scope');
    assert.equal(s5.agencyFeeSaved, 123, 'M-float-350');
  };
  checkOracleMatches(inp => current.calculateClaim(inp));
  const mutants = [
    ['M01-1500-exclusive', inp => ({ ...current.calculateClaim(inp), total: inp.distanceKm === 1500 ? 350 : current.calculateClaim(inp).total })],
    ['M02-3500-exclusive', inp => ({ ...current.calculateClaim(inp), total: inp.distanceKm === 3500 ? 520 : current.calculateClaim(inp).total })],
    ['M03-ignore-extraordinary', inp => ({ ...current.calculateClaim(inp), total: inp.reason === 'extraordinary' ? 520 : current.calculateClaim(inp).total })],
    ['M04-ignore-scope', inp => ({ ...current.calculateClaim(inp), total: inp.scope === 'arrive_non_covered' ? 520 : current.calculateClaim(inp).total })],
    ['M05-legacy-float-35pct', inp => ({ ...current.calculateClaim(inp), agencyFeeSaved: Math.round(current.calculateClaim(inp).total * 0.35) })]
  ];
  for (const [id, fn] of mutants) {
    assert.throws(() => checkOracleMatches(fn), `Mutant ${id} survived!`);
    mutationsCaught.push(id);
  }
  // M06: stale year outside ruleSet window must fail closed
  const staleRes = current.evaluateRaw({ regime: 'uk261', distanceBand: 'long', delayBand: '4plus', passengers: '1' }, { evaluationDate: '2027-01-01' });
  assert.equal(staleRes.actionsAllowed, false);
  mutationsCaught.push('M06-stale-year-blocked');

  // 6. Legacy uk-flight-uk261.state.v1 migration & rollback drill (EDI->LCA without intraUkOrEea)
  const legacySaved = {
    schemaVersion: 1,
    regime: 'uk261',
    scope: 'depart_covered',
    disruption: 'delay',
    delayBand: '4plus',
    cancelNotice: 'under7',
    cancelReroute: 'full',
    distanceBand: 'medium',
    reason: 'airline',
    passengers: 2,
    fromAirport: 'EDI',
    toAirport: 'LCA',
    distanceKm: 3646,
    airline: 'easyJet'
  };
  // Re-deriving intraUkOrEea via haversineKm ensures legacy state evaluates identically (£350 x 2 = £700)
  const h = current.haversineKm(legacySaved.fromAirport, legacySaved.toAirport);
  const upgraded = { ...legacySaved, intraUkOrEea: h.intraUkOrEea };
  assert.equal(upgraded.intraUkOrEea, true);
  assert.equal(current.calculateClaim(upgraded).total, 700);
  // Simulate rollback: removing intraUkOrEea still yields exact £700 in legacy engine using distanceBand: 'medium'
  const rolledBack = { ...upgraded };
  delete rolledBack.intraUkOrEea;
  assert.equal(legacy.calculateClaim(rolledBack).total, 700);

  return {
    oracleCases: oracleDoc.cases.length,
    totalCases: cases.length,
    matched,
    legacyBugsFixed,
    uniqueFixedPatterns: [...new Map(fixedDetails.map(d => [`${d.total}:${d.legacy}->${d.exact}`, d])).values()],
    intraRoutesChecked: intraChecked,
    mutationsCaught: mutationsCaught.length,
    regressions: regressions.length,
    unresolved: unresolved.length
  };
}

const report = runSuite();
console.log(JSON.stringify(report, null, 2));
