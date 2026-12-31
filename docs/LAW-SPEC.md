# LAW-SPEC: UK261 Flight Delay & Cancellation Statutory Compensation (`uk-flight-uk261`)

## 1. Metadata & Effective Window
- **App Slug**: `uk-flight-uk261`
- **Jurisdiction**: United Kingdom (UK — Civil Aviation Authority / CAA)
- **Statute / Scheme**: Air Passenger Rights and Air Travel Organisers' Licensing (Amendment) (EU Exit) Regulations 2019 (UK261) — £220 / £350 / £520 Statutory Compensation Tiers
- **Active Law Window**: `2021-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-04-01`
- **Currency & Rounding**: GBP (£); exact statutory integer payouts.
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | UK Civil Aviation Authority (CAA) | Delays and Cancellations — UK261 Compensation Tiers (£220 / £350 / £520) & Distance Bands | https://www.caa.co.uk/passengers-and-public/resolving-travel-problems/delays-and-cancellations/delays/ |
| S2 | UK Civil Aviation Authority (CAA) | Extraordinary Circumstances & Right to Care Thresholds (2h / 3h / 4h) | https://www.caa.co.uk/passengers-and-public/resolving-travel-problems/delays-and-cancellations/cancellations/ |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `distanceKm` | number | `> 0` | `2000` | Great-circle flight distance in kilometres (`<=1500`, `1500-3500`, `>3500`). |
| `arrivalDelayHours` | number | `>= 0` | `3.5` | Delay at final destination in hours (`>= 3` required for delay compensation). |
| `isExtraordinaryCircumstance` | boolean | `true` \| `false` | `false` | Severe weather, ATC restrictions, or security risks exempt cash compensation (`£0`). |

### 3.2 Core Statutory Constants (UK261, S1, S2)
1. **Short-Haul (`<= 1,500 km`)**: `>= 3h` delay -> **`£220`**.
2. **Medium-Haul (`1,500 – 3,500 km`)**: `>= 3h` delay -> **`£350`**.
3. **Long-Haul (`> 3,500 km`)**: `3h <= delay < 4h` -> **`£260`** (50% reduction); `>= 4h` -> **`£520`**.
4. **Exemption**: `isExtraordinaryCircumstance == true` or `arrivalDelayHours < 3` -> **`£0`**.

### 3.3 Exact Calculation Algorithm
```text
if isExtraordinaryCircumstance or arrivalDelayHours < 3:
  compensationGbp = 0
elif distanceKm <= 1500:
  compensationGbp = 220
elif distanceKm <= 3500:
  compensationGbp = 350
else:
  compensationGbp = (arrivalDelayHours >= 4) ? 520 : 260
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (1,000 km, 3.5h delay, airline fault -> £220)**: `distanceKm=1000, arrivalDelayHours=3.5, isExtraordinaryCircumstance=false, compensationGbp=220` (S1).
2. **Case 2 (2,500 km, 3.5h delay, airline fault -> £350)**: `distanceKm=2500, arrivalDelayHours=3.5, isExtraordinaryCircumstance=false, compensationGbp=350` (S1).
3. **Case 3 (5,000 km, 4.5h delay, airline fault -> £520)**: `distanceKm=5000, arrivalDelayHours=4.5, isExtraordinaryCircumstance=false, compensationGbp=520` (S1).
4. **Case 4 (5,000 km, 3.5h delay in 3-4h band, airline fault -> £260)**: `distanceKm=5000, arrivalDelayHours=3.5, isExtraordinaryCircumstance=false, compensationGbp=260` (S1).
5. **Case 5 (5,000 km, 5h delay, extraordinary weather -> £0)**: `distanceKm=5000, arrivalDelayHours=5, isExtraordinaryCircumstance=true, compensationGbp=0` (S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified UK CAA UK261 flight delay compensation tiers (£220/£350/£260/£520) and extraordinary circumstances exemption across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | R0 read-only runtime audit confirmed MATCH across all 5 spot checks (claim-engine.js defaults to uk261 £220/£350/£520/£260 and extraordinary £0); upgraded to R0-VERIFIED. | S1, S2 |
