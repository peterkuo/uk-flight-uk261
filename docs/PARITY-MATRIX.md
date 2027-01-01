# Parity Matrix — `uk-flight-uk261` (A-track `calculator-kit` Migration)

- **Source Law Spec**: `docs/LAW-SPEC.md` (`R0-VERIFIED`, UK CAA S1/S2, SI 2019/278, `reviewDue: 2027-04-01`)
- **Target Version**: `v004 · Beta` (integrating `origin/main` `d0ab3ee` `Share this app` + `43fed69` `history/v002.html` + local T3 wave2/phase9 fixes)
- **Legacy Baseline**: `tools/oracles/legacy-claim-engine.baseline.cjs` (SHA-256 `AAE49D936B5F9BDEED716DBE024DDE81789AAB60EE88DD9C95815D43F2E4BAB5`)
- **Migration Policy**: Zero feature trimming; all existing UX, offline capabilities, and storage keys preserved.

| ID | Existing Feature / Selling Point | Status | Evidence / Notes |
|---|---|---|---|
| UK-01 | UK261 (£220/£350/£520, half £260) & EU261 (€250/€400/€600, half €300) switch | `preserved` | Declarative `calculator-kit` DAG (`tools/calculator-kit/descriptor.json`); 19/19 independent Oracle cases |
| UK-02 | Route & Carrier Scope (`depart_covered`, `arrive_covered_carrier`, `arrive_non_covered` Art. 3(1)) | `preserved` | Covered in DAG + 2,100-case 3-way differential |
| UK-03 | Disruption types: Delay (`under3`, `3to4`, `4plus`) & Cancellation (`under7`, `7to13`, `14plus`; `full`, `half`, `exempt`) | `preserved` | Exhaustive enum grid in `tools/differential-test.mjs` |
| UK-04 | 110+ offline airports Haversine distance calculator + Art. 7(4) intra-UK/EEA >3,500 km cap at medium (£350/€400) + unknown route guard | `preserved` | 70/70 intra-UK/EEA >3,500 km routes verified; T3 wave2 unknown route guard retained |
| UK-05 | Passengers stepper (1–9) & Stated cause (`airline`, `unknown`, `extraordinary`) | `preserved` | `reason` enum uses `lookup.exact` (`reasonFlags`) to avoid `p03Logic.compare` Kleene `"unknown"` collision |
| UK-06 | 35% claim-agency fee saving estimate (`agencyFeeSaved`) | `corrected` | Fixed IEEE-754 float drift via BigInt `HALF_UP`: `£330: £115 → £116`, `£350: £122 → £123` (58 differential cases) |
| UK-07 | Formal British English claim letter (eligible & ineligible enquiry templates, *Huzar*, *Lipton*, CAA ADR / MCOL) | `preserved` | `buildClaimLetter` preserved identically |
| UK-08 | Copy letter (with `execCommand` fallback), Download `.txt`, Anonymous `Share` `#fragment`, Example LHR→JFK, Reset + 4s Top-Layer Undo toast | `preserved` | T3 phase9 clipboard fallback + `d0ab3ee` Help `Share this app` retained |
| UK-09 | `uk-flight-uk261.state.v1` `localStorage` persistence & legacy `#fragment` backward compatibility + rollback safety | `improved` | Losslessly re-derives `intraUkOrEea` on legacy states missing that field; verified rollback drill (`EDI→LCA`) |
| UK-10 | Offline single-file `offline.html`, dual-track `sw.js`, `history.mjs` CSP/storage isolation, R110 `#moreApps`, `data-region="GB"`, Beta `en-GB` | `preserved` | `calc-kit.js` & `calc-descriptor.js` inlined in `offline.html` and precached in `sw.js` |
| UK-11 | R130/R196 `LAW_META` export + low-profile `reviewDue` warning banner | `improved` | Exported from `claim-engine.js` (parity asserted against `descriptor.json`); checks `2027-04-01` via `checkLawReviewDue` |
| UK-12 | Explicit `distanceKm` boundary validation (`1499/1500/1501`, `3499/3500/3501`, `0..25000`) & strict invalid retraction | `improved` | Verified by R230 `amount`, `field`, and `boundary` probes in `tools/oracles/index.json` |
