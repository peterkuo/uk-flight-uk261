'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "uk-flight-uk261",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "D",
    "G"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "GB",
    "jurisdiction": "GB-UK-CAA",
    "taxYear": 2026,
    "effectiveFrom": "2021-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-04-01",
    "authority": "UK Civil Aviation Authority (CAA) · SI 2019/278",
    "officialUrl": "https://www.caa.co.uk/passengers-and-public/resolving-travel-problems/delays-and-cancellations/delays/",
    "checkedAt": "2026-12-31",
    "timeZone": "Europe/London",
    "sources": [
      "UK CAA — Delays and Cancellations: UK261 tiers (£220 / £350 / £520, 50% reduction for 3–4h >3,500 km)",
      "UK CAA — Extraordinary Circumstances & Right to Care thresholds",
      "Air Passenger Rights and Air Travel Organisers' Licensing (Amendment) (EU Exit) Regulations 2019 (SI 2019/278)",
      "Regulation (EC) No 261/2004 (optional EU261 EUR €250 / €400 / €600 comparison)"
    ],
    "exclusions": [
      "Does not compute Art. 9 meal/hotel receipt reimbursements or court filing fees",
      "Does not verify actual operating carrier identity or external causation evidence"
    ],
    "assumptions": [
      "Passenger holds a confirmed reservation and met Art. 3(2) check-in requirements",
      "Arrival delay is measured at the final destination when at least one aircraft door opens",
      "Intra-UK/EEA flights > 1,500 km are capped at the medium tier (£350 / €400) per Art. 7(4)"
    ]
  },
  "ruleSets": [
    {
      "id": "uk261-2021-2026",
      "from": "2021-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "uk261_2026"
    }
  ],
  "format": {
    "currency": "GBP",
    "moneyDigits": 0,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "regime",
      "type": "enum",
      "options": [
        "uk261",
        "eu261"
      ],
      "default": "uk261",
      "privacy": "public",
      "required": true
    },
    {
      "id": "scope",
      "type": "enum",
      "options": [
        "depart_covered",
        "arrive_covered_carrier",
        "arrive_non_covered"
      ],
      "default": "depart_covered",
      "privacy": "public",
      "required": true
    },
    {
      "id": "disruption",
      "type": "enum",
      "options": [
        "delay",
        "cancel"
      ],
      "default": "delay",
      "privacy": "public",
      "required": true
    },
    {
      "id": "delayBand",
      "type": "enum",
      "options": [
        "under3",
        "3to4",
        "4plus"
      ],
      "default": "4plus",
      "privacy": "public",
      "required": true
    },
    {
      "id": "cancelNotice",
      "type": "enum",
      "options": [
        "under7",
        "7to13",
        "14plus"
      ],
      "default": "under7",
      "privacy": "public",
      "required": true
    },
    {
      "id": "cancelReroute",
      "type": "enum",
      "options": [
        "full",
        "half",
        "exempt"
      ],
      "default": "full",
      "privacy": "public",
      "required": true
    },
    {
      "id": "distanceBand",
      "type": "enum",
      "options": [
        "short",
        "medium",
        "long"
      ],
      "default": "long",
      "privacy": "public",
      "required": true
    },
    {
      "id": "distanceKm",
      "type": "integer",
      "min": "0",
      "max": "25000",
      "default": "0",
      "emptyValue": "0",
      "privacy": "public",
      "required": false
    },
    {
      "id": "intraUkOrEea",
      "type": "boolean",
      "default": false,
      "privacy": "public",
      "required": true
    },
    {
      "id": "reason",
      "type": "enum",
      "options": [
        "airline",
        "unknown",
        "extraordinary"
      ],
      "default": "airline",
      "privacy": "public",
      "required": true
    },
    {
      "id": "passengers",
      "type": "integer",
      "min": "1",
      "max": "9",
      "default": "1",
      "privacy": "public",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "lhr-jfk-ba117-2pax",
      "kind": "synthetic",
      "values": {
        "regime": "uk261",
        "scope": "depart_covered",
        "disruption": "delay",
        "delayBand": "4plus",
        "cancelNotice": "under7",
        "cancelReroute": "full",
        "distanceBand": "long",
        "distanceKm": "5540",
        "intraUkOrEea": false,
        "reason": "airline",
        "passengers": "2"
      }
    }
  ],
  "params": {
    "uk261_2026": {
      "rates": {
        "uk261": {
          "short": "220",
          "medium": "350",
          "long": "520"
        },
        "eu261": {
          "short": "250",
          "medium": "400",
          "long": "600"
        }
      },
      "reasonFlags": {
        "airline": {
          "isExtraordinary": false
        },
        "unknown": {
          "isExtraordinary": false
        },
        "extraordinary": {
          "isExtraordinary": true
        }
      },
      "shortMaxKm": "1500",
      "mediumMaxKm": "3500",
      "halfDiv": "2",
      "agencyFeePct": "35",
      "percentDiv": "100",
      "minPassengers": "1",
      "maxPassengers": "9"
    }
  },
  "nodes": [
    {
      "id": "useKm",
      "op": "logic.gt",
      "args": [
        "$in.distanceKm",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "isKmShort",
      "op": "logic.lte",
      "args": [
        "$in.distanceKm",
        "$p.shortMaxKm"
      ]
    },
    {
      "id": "isKmOverMedium",
      "op": "logic.gt",
      "args": [
        "$in.distanceKm",
        "$p.mediumMaxKm"
      ]
    },
    {
      "id": "notIntraUkOrEea",
      "op": "logic.not",
      "args": [
        "$in.intraUkOrEea"
      ]
    },
    {
      "id": "isKmLong",
      "op": "logic.and",
      "args": [
        "$n.isKmOverMedium",
        "$n.notIntraUkOrEea"
      ]
    },
    {
      "id": "kmBandNonShort",
      "op": "logic.if",
      "args": [
        "$n.isKmLong",
        {
          "literal": "long"
        },
        {
          "literal": "medium"
        }
      ]
    },
    {
      "id": "kmBand",
      "op": "logic.if",
      "args": [
        "$n.isKmShort",
        {
          "literal": "short"
        },
        "$n.kmBandNonShort"
      ]
    },
    {
      "id": "effectiveDistanceBand",
      "op": "logic.if",
      "args": [
        "$n.useKm",
        "$n.kmBand",
        "$in.distanceBand"
      ]
    },
    {
      "id": "regimeRates",
      "op": "lookup.exact",
      "args": [
        "$p.rates",
        "$in.regime"
      ]
    },
    {
      "id": "basePerPerson",
      "op": "lookup.exact",
      "args": [
        "$n.regimeRates",
        "$n.effectiveDistanceBand"
      ]
    },
    {
      "id": "halfPerPerson",
      "op": "math.divRound",
      "args": [
        "$n.basePerPerson",
        "$p.halfDiv"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "isNonCoveredScope",
      "op": "logic.eq",
      "args": [
        "$in.scope",
        {
          "literal": "arrive_non_covered"
        }
      ]
    },
    {
      "id": "isExtraordinary",
      "op": "lookup.exact",
      "args": [
        "$p.reasonFlags",
        "$in.reason"
      ],
      "field": "isExtraordinary"
    },
    {
      "id": "isDelay",
      "op": "logic.eq",
      "args": [
        "$in.disruption",
        {
          "literal": "delay"
        }
      ]
    },
    {
      "id": "isUnder3",
      "op": "logic.eq",
      "args": [
        "$in.delayBand",
        {
          "literal": "under3"
        }
      ]
    },
    {
      "id": "is3to4",
      "op": "logic.eq",
      "args": [
        "$in.delayBand",
        {
          "literal": "3to4"
        }
      ]
    },
    {
      "id": "isLongBand",
      "op": "logic.eq",
      "args": [
        "$n.effectiveDistanceBand",
        {
          "literal": "long"
        }
      ]
    },
    {
      "id": "isDelayHalf",
      "op": "logic.and",
      "args": [
        "$n.is3to4",
        "$n.isLongBand"
      ]
    },
    {
      "id": "isCancelNotice14Plus",
      "op": "logic.eq",
      "args": [
        "$in.cancelNotice",
        {
          "literal": "14plus"
        }
      ]
    },
    {
      "id": "isCancelRerouteExempt",
      "op": "logic.eq",
      "args": [
        "$in.cancelReroute",
        {
          "literal": "exempt"
        }
      ]
    },
    {
      "id": "isCancelRerouteHalf",
      "op": "logic.eq",
      "args": [
        "$in.cancelReroute",
        {
          "literal": "half"
        }
      ]
    },
    {
      "id": "delayNonUnder3Status",
      "op": "logic.if",
      "args": [
        "$n.isDelayHalf",
        {
          "literal": "eligible_half"
        },
        {
          "literal": "eligible_full"
        }
      ]
    },
    {
      "id": "delayStatus",
      "op": "logic.if",
      "args": [
        "$n.isUnder3",
        {
          "literal": "ineligible_delay"
        },
        "$n.delayNonUnder3Status"
      ]
    },
    {
      "id": "cancelRerouteStatus",
      "op": "logic.if",
      "args": [
        "$n.isCancelRerouteHalf",
        {
          "literal": "eligible_half"
        },
        {
          "literal": "eligible_full"
        }
      ]
    },
    {
      "id": "cancelNot14Status",
      "op": "logic.if",
      "args": [
        "$n.isCancelRerouteExempt",
        {
          "literal": "ineligible_reroute"
        },
        "$n.cancelRerouteStatus"
      ]
    },
    {
      "id": "cancelStatus",
      "op": "logic.if",
      "args": [
        "$n.isCancelNotice14Plus",
        {
          "literal": "ineligible_notice"
        },
        "$n.cancelNot14Status"
      ]
    },
    {
      "id": "disruptionStatus",
      "op": "logic.if",
      "args": [
        "$n.isDelay",
        "$n.delayStatus",
        "$n.cancelStatus"
      ]
    },
    {
      "id": "afterExtraordinaryStatus",
      "op": "logic.if",
      "args": [
        "$n.isExtraordinary",
        {
          "literal": "ineligible_extraordinary"
        },
        "$n.disruptionStatus"
      ]
    },
    {
      "id": "statusCode",
      "op": "logic.if",
      "args": [
        "$n.isNonCoveredScope",
        {
          "literal": "ineligible_scope"
        },
        "$n.afterExtraordinaryStatus"
      ]
    },
    {
      "id": "isEligibleFull",
      "op": "logic.eq",
      "args": [
        "$n.statusCode",
        {
          "literal": "eligible_full"
        }
      ]
    },
    {
      "id": "halfApplied",
      "op": "logic.eq",
      "args": [
        "$n.statusCode",
        {
          "literal": "eligible_half"
        }
      ]
    },
    {
      "id": "eligible",
      "op": "logic.or",
      "args": [
        "$n.isEligibleFull",
        "$n.halfApplied"
      ]
    },
    {
      "id": "checkedPassengers",
      "op": "round.clamp",
      "args": [
        "$in.passengers"
      ],
      "hardMin": "$p.minPassengers",
      "hardMax": "$p.maxPassengers"
    },
    {
      "id": "eligiblePerPerson",
      "op": "logic.if",
      "args": [
        "$n.halfApplied",
        "$n.halfPerPerson",
        "$n.basePerPerson"
      ]
    },
    {
      "id": "perPerson",
      "op": "logic.if",
      "args": [
        "$n.eligible",
        "$n.eligiblePerPerson",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "total",
      "op": "math.mul",
      "args": [
        "$n.perPerson",
        "$n.checkedPassengers"
      ]
    },
    {
      "id": "agencyFeeSaved",
      "op": "math.mulDivRound",
      "args": [
        "$n.total",
        "$p.agencyFeePct",
        "$p.percentDiv"
      ],
      "rounding": "HALF_UP"
    }
  ],
  "outputs": [
    {
      "id": "effectiveDistanceBand",
      "ref": "$n.effectiveDistanceBand",
      "type": "string"
    },
    {
      "id": "statusCode",
      "ref": "$n.statusCode",
      "type": "string"
    },
    {
      "id": "eligible",
      "ref": "$n.eligible",
      "type": "boolean"
    },
    {
      "id": "halfApplied",
      "ref": "$n.halfApplied",
      "type": "boolean"
    },
    {
      "id": "basePerPerson",
      "ref": "$n.basePerPerson",
      "type": "money"
    },
    {
      "id": "perPerson",
      "ref": "$n.perPerson",
      "type": "money"
    },
    {
      "id": "total",
      "ref": "$n.total",
      "type": "money"
    },
    {
      "id": "agencyFeeSaved",
      "ref": "$n.agencyFeeSaved",
      "type": "money"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "total",
          "agencyFeeSaved"
        ]
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "input",
      "result",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "allowlist",
    "shareFields": [
      "regime",
      "scope",
      "disruption",
      "delayBand",
      "cancelNotice",
      "cancelReroute",
      "distanceBand",
      "reason",
      "passengers"
    ],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "LAW-SPEC-01-SHORT-1000KM-3H5",
      "LAW-SPEC-02-MEDIUM-2500KM-3H5",
      "LAW-SPEC-03-LONG-5000KM-4H5",
      "LAW-SPEC-04-LONG-5000KM-3H5-HALF",
      "LAW-SPEC-05-LONG-5000KM-EXTRAORDINARY",
      "UK261-BOUNDARY-1500KM",
      "UK261-BOUNDARY-1501KM",
      "UK261-BOUNDARY-3500KM",
      "UK261-BOUNDARY-3501KM",
      "UK261-INTRA-UK-EEA-OVER-3500KM-CAP",
      "UK261-DELAY-UNDER-3H",
      "UK261-SCOPE-NON-COVERED",
      "UK261-CANCEL-UNDER7-FULL",
      "UK261-CANCEL-7TO13-HALF",
      "UK261-CANCEL-7TO13-EXEMPT",
      "UK261-CANCEL-14PLUS-EXEMPT",
      "EU261-SHORT-MEDIUM-LONG",
      "UK261-AGENCY-FEE-HALF-UP-350",
      "UK261-AGENCY-FEE-HALF-UP-330"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": false,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
