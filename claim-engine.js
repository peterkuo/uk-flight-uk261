'use strict';

(function (root) {
  const _kit = root.CalculatorKit || (typeof require === 'function' ? require('./calc-kit.js') : null);
  const _descriptor = root.CalculatorDescriptor || (typeof require === 'function' ? require('./calc-descriptor.js') : null);
  if (!_kit || !_descriptor) {
    throw new Error('Missing calculator-kit runtime (calc-kit.js / calc-descriptor.js)');
  }
  const _engine = _kit.createCalculatorEngine(_descriptor);

  // Mirrors tools/calculator-kit/descriptor.json LAW_META (verified by tools/verify.mjs)
  const LAW_META = Object.freeze({
    region: 'GB',
    jurisdiction: 'GB-UK-CAA',
    taxYear: 2026,
    effectiveFrom: '2021-01-01',
    effectiveTo: '2026-12-31',
    reviewDue: '2027-04-01',
    authority: 'UK Civil Aviation Authority (CAA) · SI 2019/278',
    officialUrl: 'https://www.caa.co.uk/passengers-and-public/resolving-travel-problems/delays-and-cancellations/delays/',
    checkedAt: '2026-12-31',
    timeZone: 'Europe/London'
  });

  const AIRPORTS = {
    // United Kingdom (GB)
    LHR: ['London Heathrow', 51.4700, -0.4543, 'uk'],
    LGW: ['London Gatwick', 51.1537, -0.1821, 'uk'],
    STN: ['London Stansted', 51.8860, 0.2389, 'uk'],
    LTN: ['London Luton', 51.8747, -0.3683, 'uk'],
    LCY: ['London City', 51.5053, 0.0553, 'uk'],
    SEN: ['London Southend', 51.5714, 0.6956, 'uk'],
    MAN: ['Manchester', 53.3537, -2.2750, 'uk'],
    BHX: ['Birmingham', 52.4539, -1.7480, 'uk'],
    EDI: ['Edinburgh', 55.9500, -3.3725, 'uk'],
    GLA: ['Glasgow', 55.8719, -4.4331, 'uk'],
    ABZ: ['Aberdeen', 57.2019, -2.1978, 'uk'],
    BRS: ['Bristol', 51.3827, -2.7191, 'uk'],
    NCL: ['Newcastle', 55.0375, -1.6917, 'uk'],
    LBA: ['Leeds Bradford', 53.8659, -1.6606, 'uk'],
    LPL: ['Liverpool John Lennon', 53.3336, -2.8497, 'uk'],
    EMA: ['East Midlands', 52.8311, -1.3281, 'uk'],
    BFS: ['Belfast International', 54.6575, -6.2158, 'uk'],
    BHD: ['Belfast City', 54.6181, -5.8725, 'uk'],
    CWL: ['Cardiff', 51.3967, -3.3433, 'uk'],
    SOU: ['Southampton', 50.9503, -1.3568, 'uk'],
    INV: ['Inverness', 57.5425, -4.0475, 'uk'],
    EXT: ['Exeter', 50.7344, -3.4139, 'uk'],
    BOH: ['Bournemouth', 50.7800, -1.8425, 'uk'],
    NWI: ['Norwich', 52.6758, 1.2828, 'uk'],
    // EEA / EU & Common European Holiday Routes
    DUB: ['Dublin', 53.4213, -6.2701, 'eea'],
    ORK: ['Cork', 51.8413, -8.4911, 'eea'],
    AMS: ['Amsterdam Schiphol', 52.3086, 4.7639, 'eea'],
    CDG: ['Paris Charles de Gaulle', 49.0097, 2.5479, 'eea'],
    ORY: ['Paris Orly', 48.7233, 2.3794, 'eea'],
    NCE: ['Nice', 43.6584, 7.2159, 'eea'],
    LYS: ['Lyon', 45.7256, 5.0811, 'eea'],
    FRA: ['Frankfurt', 50.0379, 8.5622, 'eea'],
    MUC: ['Munich', 48.3538, 11.7861, 'eea'],
    BER: ['Berlin Brandenburg', 52.3667, 13.5033, 'eea'],
    DUS: ['Dusseldorf', 51.2895, 6.7668, 'eea'],
    MAD: ['Madrid Barajas', 40.4983, -3.5676, 'eea'],
    BCN: ['Barcelona El Prat', 41.2974, 2.0833, 'eea'],
    PMI: ['Palma de Mallorca', 39.5517, 2.7388, 'eea'],
    AGP: ['Malaga', 36.6749, -4.4991, 'eea'],
    ALC: ['Alicante', 38.2822, -0.5582, 'eea'],
    TFS: ['Tenerife South', 28.0445, -16.5725, 'eea'],
    LPA: ['Gran Canaria', 27.9319, -15.3866, 'eea'],
    ACE: ['Lanzarote', 28.9455, -13.6052, 'eea'],
    FCO: ['Rome Fiumicino', 41.8003, 12.2389, 'eea'],
    MXP: ['Milan Malpensa', 45.6306, 8.7281, 'eea'],
    VCE: ['Venice Marco Polo', 45.5053, 12.3519, 'eea'],
    NAP: ['Naples', 40.8860, 14.2908, 'eea'],
    LIS: ['Lisbon', 38.7742, -9.1342, 'eea'],
    OPO: ['Porto', 41.2481, -8.6814, 'eea'],
    FAO: ['Faro', 37.0144, -7.9659, 'eea'],
    ZRH: ['Zurich', 47.4647, 8.5492, 'eea'],
    GVA: ['Geneva', 46.2381, 6.1089, 'eea'],
    VIE: ['Vienna', 48.1103, 16.5697, 'eea'],
    BRU: ['Brussels', 50.9014, 4.4844, 'eea'],
    CPH: ['Copenhagen', 55.6180, 12.6560, 'eea'],
    OSL: ['Oslo Gardermoen', 60.1939, 11.1004, 'eea'],
    ARN: ['Stockholm Arlanda', 59.6519, 17.9186, 'eea'],
    HEL: ['Helsinki', 60.3172, 24.9633, 'eea'],
    ATH: ['Athens', 37.9364, 23.9445, 'eea'],
    HER: ['Heraklion', 35.3397, 25.1803, 'eea'],
    LCA: ['Larnaca', 34.8751, 33.6249, 'eea'],
    PFO: ['Paphos', 34.7180, 32.4857, 'eea'],
    PRG: ['Prague', 50.1008, 14.2600, 'eea'],
    WAW: ['Warsaw Chopin', 52.1657, 20.9671, 'eea'],
    KRK: ['Krakow', 50.0777, 19.7848, 'eea'],
    BUD: ['Budapest', 47.4298, 19.2611, 'eea'],
    MLA: ['Malta', 35.8575, 14.4775, 'eea'],
    KEF: ['Reykjavik Keflavik', 63.9850, -22.6056, 'eea'],
    // Non-EEA Europe & Middle East / Africa
    IST: ['Istanbul', 41.2753, 28.7519, 'other'],
    SAW: ['Istanbul Sabiha Gokcen', 40.8986, 29.3092, 'other'],
    AYT: ['Antalya', 36.8987, 30.8005, 'other'],
    DXB: ['Dubai', 25.2532, 55.3657, 'other'],
    AUH: ['Abu Dhabi', 24.4330, 54.6511, 'other'],
    DOH: ['Doha Hamad', 25.2731, 51.6081, 'other'],
    JNB: ['Johannesburg', -26.1392, 28.2460, 'other'],
    CPT: ['Cape Town', -33.9648, 18.6017, 'other'],
    NBO: ['Nairobi', -1.3192, 36.9278, 'other'],
    LOS: ['Lagos', 6.5774, 3.3212, 'other'],
    RAK: ['Marrakech', 31.6069, -8.0363, 'other'],
    // North & South America
    JFK: ['New York JFK', 40.6413, -73.7781, 'other'],
    EWR: ['Newark', 40.6895, -74.1745, 'other'],
    BOS: ['Boston Logan', 42.3656, -71.0096, 'other'],
    IAD: ['Washington Dulles', 38.9531, -77.4565, 'other'],
    ORD: ['Chicago O Hare', 41.9742, -87.9073, 'other'],
    ATL: ['Atlanta', 33.6407, -84.4277, 'other'],
    MIA: ['Miami', 25.7959, -80.2870, 'other'],
    MCO: ['Orlando', 28.4312, -81.3081, 'other'],
    LAX: ['Los Angeles', 33.9416, -118.4085, 'other'],
    SFO: ['San Francisco', 37.6213, -122.3790, 'other'],
    LAS: ['Las Vegas', 36.0840, -115.1537, 'other'],
    YYZ: ['Toronto Pearson', 43.6777, -79.6248, 'other'],
    YVR: ['Vancouver', 49.1967, -123.1815, 'other'],
    YUL: ['Montreal', 45.4706, -73.7408, 'other'],
    CUN: ['Cancun', 21.0365, -86.8771, 'other'],
    MEX: ['Mexico City', 19.4363, -99.0721, 'other'],
    BGI: ['Barbados', 13.0746, -59.4925, 'other'],
    MBJ: ['Montego Bay', 18.5037, -77.9134, 'other'],
    GRU: ['Sao Paulo Guarulhos', -23.4356, -46.4731, 'other'],
    // Asia-Pacific
    DEL: ['Delhi', 28.5562, 77.1000, 'other'],
    BOM: ['Mumbai', 19.0896, 72.8656, 'other'],
    BLR: ['Bengaluru', 13.1986, 77.7066, 'other'],
    SIN: ['Singapore Changi', 1.3644, 103.9915, 'other'],
    HKG: ['Hong Kong', 22.3080, 113.9185, 'other'],
    BKK: ['Bangkok Suvarnabhumi', 13.6900, 100.7501, 'other'],
    KUL: ['Kuala Lumpur', 2.7456, 101.7072, 'other'],
    HND: ['Tokyo Haneda', 35.5494, 139.7798, 'other'],
    NRT: ['Tokyo Narita', 35.7720, 140.3929, 'other'],
    ICN: ['Seoul Incheon', 37.4602, 126.4407, 'other'],
    TPE: ['Taipei Taoyuan', 25.0797, 121.2342, 'other'],
    PVG: ['Shanghai Pudong', 31.1443, 121.8083, 'other'],
    PEK: ['Beijing Capital', 40.0799, 116.6031, 'other'],
    SYD: ['Sydney', -33.9399, 151.1753, 'other'],
    MEL: ['Melbourne', -37.6690, 144.8410, 'other'],
    AKL: ['Auckland', -37.0082, 174.7850, 'other']
  };

  const AIRLINES = [
    'British Airways',
    'easyJet',
    'Ryanair',
    'Jet2.com',
    'Virgin Atlantic',
    'Wizz Air UK',
    'TUI Airways',
    'Loganair',
    'Aer Lingus',
    'KLM',
    'Air France',
    'Lufthansa',
    'Iberia',
    'Vueling',
    'TAP Air Portugal',
    'Swiss International Air Lines',
    'Turkish Airlines',
    'Emirates',
    'Qatar Airways',
    'Virgin Australia'
  ];

  const RATES = {
    uk261: { currency: 'GBP', symbol: '£', short: 220, medium: 350, long: 520 },
    eu261: { currency: 'EUR', symbol: '€', short: 250, medium: 400, long: 600 }
  };

  function haversineKm(fromCode, toCode) {
    const a = AIRPORTS[String(fromCode || '').trim().toUpperCase()];
    const b = AIRPORTS[String(toCode || '').trim().toUpperCase()];
    if (!a || !b || fromCode.trim().toUpperCase() === toCode.trim().toUpperCase()) return null;
    const toRad = deg => (deg * Math.PI) / 180;
    const R = 6371;
    const dLat = toRad(b[1] - a[1]);
    const dLon = toRad(b[2] - a[2]);
    const lat1 = toRad(a[1]);
    const lat2 = toRad(b[1]);
    const s = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
    const km = Math.round(2 * R * Math.asin(Math.min(1, Math.sqrt(s))));
    const intraUkOrEea = a[3] !== 'other' && b[3] !== 'other';
    let band = 'short';
    if (km > 3500 && !intraUkOrEea) band = 'long';
    else if (km > 1500) band = 'medium';
    return {
      km,
      band,
      intraUkOrEea,
      fromName: a[0],
      toName: b[0],
      fromArea: a[3],
      toArea: b[3]
    };
  }

  function calculateClaim(rawInput) {
    const input = rawInput || {};
    const regime = input.regime === 'eu261' ? 'eu261' : 'uk261';
    const rateSet = RATES[regime];
    const scope = ['depart_covered', 'arrive_covered_carrier', 'arrive_non_covered'].includes(input.scope)
      ? input.scope
      : 'depart_covered';
    const disruption = input.disruption === 'cancel' ? 'cancel' : 'delay';
    const delayBand = ['under3', '3to4', '4plus'].includes(input.delayBand) ? input.delayBand : '4plus';
    const cancelNotice = ['under7', '7to13', '14plus'].includes(input.cancelNotice) ? input.cancelNotice : 'under7';
    const cancelReroute = ['full', 'half', 'exempt'].includes(input.cancelReroute) ? input.cancelReroute : 'full';
    const distanceBand = ['short', 'medium', 'long'].includes(input.distanceBand) ? input.distanceBand : 'long';
    const reason = ['airline', 'unknown', 'extraordinary'].includes(input.reason) ? input.reason : 'airline';
    const paxRaw = Number.parseInt(input.passengers, 10);
    const passengers = Number.isFinite(paxRaw) ? Math.max(1, Math.min(9, paxRaw)) : 1;

    const distanceKmNum = Number(input.distanceKm);
    const hasDistanceKm = Number.isFinite(distanceKmNum) && distanceKmNum > 0;
    const distanceKm = hasDistanceKm ? Math.min(25000, Math.round(distanceKmNum)) : 0;
    const intraUkOrEea = Boolean(input.intraUkOrEea);

    const evalRes = _engine.evaluate({
      regime,
      scope,
      disruption,
      delayBand,
      cancelNotice,
      cancelReroute,
      distanceBand,
      distanceKm: String(distanceKm),
      intraUkOrEea,
      reason,
      passengers: String(passengers)
    });
    if (!evalRes.actionsAllowed || !evalRes.snapshot) {
      throw new Error('calculator-kit evaluation failed: ' + (evalRes.reason || evalRes.status));
    }

    const out = evalRes.snapshot.outputs;
    const effectiveDistanceBand = out.effectiveDistanceBand;
    const statusCode = out.statusCode;
    const eligible = Boolean(out.eligible);
    const halfApplied = Boolean(out.halfApplied);
    const basePerPerson = _kit.toSafeIntegerOrThrow(out.basePerPerson);
    const perPerson = _kit.toSafeIntegerOrThrow(out.perPerson);
    const total = _kit.toSafeIntegerOrThrow(out.total);
    const agencyFeeSaved = _kit.toSafeIntegerOrThrow(out.agencyFeeSaved);
    const regName = regime === 'uk261' ? 'UK261' : 'EU261';

    let legalBasis = '';
    let summary = '';

    if (statusCode === 'ineligible_scope') {
      legalBasis = regName + ' Art. 3(1)';
      summary = 'Arrivals from outside the ' + (regime === 'uk261' ? 'UK' : 'EU/EEA') +
        ' on a non-UK/non-EU operating carrier are not covered by ' + regName + ' fixed compensation.';
    } else if (statusCode === 'ineligible_extraordinary') {
      legalBasis = regName + ' Art. 5(3)';
      summary = 'Genuine extraordinary circumstances (e.g. severe weather or ATC shutdown) normally exempt fixed compensation, though Art. 9 care & assistance expenses remain claimable.';
    } else if (statusCode === 'ineligible_delay') {
      legalBasis = regName + ' Art. 6 & Art. 7';
      summary = 'Fixed monetary compensation requires an arrival delay of at least 3 hours at your final destination.';
    } else if (statusCode === 'eligible_half' && disruption === 'delay') {
      legalBasis = regName + ' Art. 7(2)(c)';
      summary = 'Long-haul flights (>3,500 km) delayed between 3 and 4 hours on arrival qualify for 50% statutory compensation.';
    } else if (statusCode === 'eligible_full' && disruption === 'delay') {
      legalBasis = regName + ' Art. 7(1)(' + (effectiveDistanceBand === 'short' ? 'a' : effectiveDistanceBand === 'medium' ? 'b' : 'c') + ')';
      summary = 'Arrival delay of ' + (delayBand === '4plus' ? '4+ hours' : '3+ hours') + ' qualifies for full ' + regName + ' statutory compensation.';
    } else if (statusCode === 'ineligible_notice') {
      legalBasis = regName + ' Art. 5(1)(c)(i)';
      summary = 'Cancellations notified at least 14 days before departure do not qualify for fixed statutory compensation (refund or rerouting under Art. 8 still applies).';
    } else if (statusCode === 'ineligible_reroute') {
      legalBasis = regName + ' Art. 5(1)(c)';
      summary = 'Rerouting arrived within the statutory notice-and-timing exemption window, so fixed compensation does not apply.';
    } else if (statusCode === 'eligible_half') {
      legalBasis = regName + ' Art. 5(1)(c) & Art. 7(2)';
      summary = 'Cancelled flight with rerouted arrival inside the Art. 7(2) threshold qualifies for 50% statutory compensation.';
    } else {
      legalBasis = regName + ' Art. 5(1)(c) & Art. 7(1)(' + (effectiveDistanceBand === 'short' ? 'a' : effectiveDistanceBand === 'medium' ? 'b' : 'c') + ')';
      summary = 'Short-notice cancellation without qualifying timely rerouting entitles each passenger to full statutory compensation.';
    }

    return {
      regime,
      regName,
      scope,
      disruption,
      delayBand,
      cancelNotice,
      cancelReroute,
      distanceBand: effectiveDistanceBand,
      reason,
      passengers,
      eligible,
      halfApplied,
      currency: rateSet.currency,
      symbol: rateSet.symbol,
      basePerPerson,
      perPerson,
      total,
      agencyFeeSaved,
      statusCode,
      legalBasis,
      summary,
      ruleSetId: evalRes.ruleSetId,
      engineVersion: _kit.ENGINE_VERSION
    };
  }

  function cleanField(val, fallback) {
    const s = String(val || '').replace(/[\r\n]+/g, ' ').trim();
    return s || fallback;
  }

  function buildClaimLetter(claim, rawDetails) {
    const d = rawDetails || {};
    const airline = cleanField(d.airline, '[Airline Name]');
    const passengerName = cleanField(d.passengerName, '[Passenger Full Name]');
    const bookingRef = cleanField(d.bookingRef, '[Booking Reference / PNR]');
    const flightNumber = cleanField(d.flightNumber, '[Flight Number]').toUpperCase();
    const flightDate = cleanField(d.flightDate, '[DD Month YYYY]');
    const route = cleanField(d.route, '[Departure Airport] to [Arrival Airport]');
    const scheduledArrival = cleanField(d.scheduledArrival, '');
    const actualArrival = cleanField(d.actualArrival, '');
    const contact = cleanField(d.contact, '[Your Email Address / Postal Address]');
    const today = cleanField(d.today, new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }));
    const distanceKm = Number.isFinite(Number(d.distanceKm)) && Number(d.distanceKm) > 0 ? Math.round(Number(d.distanceKm)) : null;

    const lawFull = claim.regime === 'uk261'
      ? 'Regulation (EC) No 261/2004, as retained in UK domestic law by the Air Passenger Rights and Air Travel Organisers\' Licensing (Amendment) (EU Exit) Regulations 2019 ("UK261")'
      : 'Regulation (EC) No 261/2004 ("EU261")';

    const distanceDesc = claim.distanceBand === 'short'
      ? '1,500 km or less'
      : claim.distanceBand === 'medium'
        ? 'between 1,500 km and 3,500 km (or over 1,500 km intra-UK/EEA)'
        : 'over 3,500 km';

    const amountStr = claim.symbol + claim.total.toLocaleString('en-GB');
    const perPersonStr = claim.symbol + claim.perPerson.toLocaleString('en-GB');

    const lines = [];
    lines.push('Date: ' + today);
    lines.push('To: Customer Relations / Passenger Claims Department, ' + airline);
    lines.push('');

    if (!claim.eligible) {
      lines.push('Subject: Enquiry & Care Expenses Claim – Flight ' + flightNumber + ' (' + flightDate + ') – Ref: ' + bookingRef);
      lines.push('');
      lines.push('Dear Customer Relations Team,');
      lines.push('');
      lines.push('I am writing regarding the disruption to flight ' + flightNumber + ' on ' + flightDate + ' (' + route + '), booked under reference ' + bookingRef + ' for ' + claim.passengers + (claim.passengers === 1 ? ' passenger.' : ' passengers.'));
      lines.push('');
      lines.push('Based on the current details entered (' + claim.legalBasis + '), fixed monetary compensation under Article 7 does not appear to apply because: ' + claim.summary);
      lines.push('');
      lines.push('However, please confirm the exact operational cause and final arrival time on record, and advise how to submit receipts for reimbursement of reasonable meals, refreshments, accommodation, or local transfers owed under Article 9 (Right to Care) if applicable.');
      lines.push('');
      lines.push('Yours faithfully,');
      lines.push('');
      lines.push(passengerName);
      lines.push('Contact: ' + contact);
      return lines.join('\n');
    }

    lines.push('Subject: Formal Claim for Statutory Flight Compensation (' + amountStr + ') – Flight ' + flightNumber + ' (' + flightDate + ') – Ref: ' + bookingRef);
    lines.push('');
    lines.push('Dear Customer Relations Team,');
    lines.push('');
    lines.push('I am writing to formally claim statutory compensation under ' + lawFull + ' in respect of the following flight disruption:');
    lines.push('');
    lines.push('- Passenger Name(s): ' + passengerName + ' (' + claim.passengers + (claim.passengers === 1 ? ' passenger)' : ' passengers)'));
    lines.push('- Booking Reference (PNR): ' + bookingRef);
    lines.push('- Flight Number & Date: ' + flightNumber + ' on ' + flightDate);
    lines.push('- Route: ' + route + (distanceKm ? ' (approx. ' + distanceKm.toLocaleString('en-GB') + ' km great-circle distance)' : ''));
    if (scheduledArrival || actualArrival) {
      lines.push('- Arrival Times: Scheduled ' + (scheduledArrival || '[HH:MM]') + ' / Actual ' + (actualArrival || '[HH:MM]'));
    }
    if (claim.disruption === 'delay') {
      lines.push('- Disruption: Arrival delay of ' + (claim.delayBand === '4plus' ? '4 hours or more' : '3 hours or more') + ' at the final destination');
    } else {
      const noticeText = claim.cancelNotice === 'under7' ? 'fewer than 7 days before departure' : 'between 7 and 13 days before departure';
      lines.push('- Disruption: Flight cancelled with ' + noticeText + ' without qualifying timely rerouting');
    }
    lines.push('');
    lines.push('Statutory Entitlement (' + claim.legalBasis + '):');
    lines.push('For a flight distance of ' + distanceDesc + ', the statutory compensation rate is ' + perPersonStr + ' per passenger' +
      (claim.halfApplied ? ' (applying the 50% Article 7(2) threshold)' : '') +
      '. For ' + claim.passengers + (claim.passengers === 1 ? ' passenger' : ' passengers') +
      ', the total statutory sum payable is ' + amountStr + '.');
    lines.push('');

    if (claim.reason === 'airline') {
      if (claim.regime === 'uk261') {
        lines.push('As established in Jet2.com Ltd v Huzar [2014] EWCA Civ 791 and Lipton v BA CityFlyer Ltd [2024] UKSC 24, routine technical defects and airline crew illness or rostering issues are inherent to the normal exercise of an air carrier\'s activity and do not constitute "extraordinary circumstances" under Article 5(3).');
      } else {
        lines.push('Under established EU261 case law (Wallentin-Hermann C-549/07 and Krüsemann C-195/17), routine technical defects and airline staff illness or operational scheduling issues do not constitute "extraordinary circumstances" under Article 5(3).');
      }
    } else {
      lines.push('Should ' + airline + ' seek to rely on "extraordinary circumstances" under Article 5(3), please provide full documentary evidence of the specific external cause and all reasonable measures taken to avoid the disruption.');
    }

    lines.push('');
    lines.push('Please make payment of ' + amountStr + ' directly to me without any deduction or third-party fee. Please acknowledge this claim within 14 days and settle the full balance within 28 days of this letter.');
    lines.push('');
    lines.push('If this claim is not resolved satisfactorily within that period, I will refer the matter to the relevant ' +
      (claim.regime === 'uk261' ? 'UK CAA-approved Alternative Dispute Resolution (ADR) scheme or issue a claim via the County Court (Money Claim Online)' : 'national enforcement body / Alternative Dispute Resolution (ADR) scheme') +
      ' without further notice.');
    lines.push('');
    lines.push('Yours faithfully,');
    lines.push('');
    lines.push(passengerName);
    lines.push('Contact: ' + contact);

    return lines.join('\n');
  }

  function checkReviewDue(now) {
    return _kit.checkLawReviewDue(LAW_META, now instanceof Date ? now : new Date());
  }

  function evaluateRaw(rawInputs, options) {
    return _engine.evaluate(rawInputs, options);
  }

  const api = {
    LAW_META,
    DESCRIPTOR: _descriptor,
    ENGINE_VERSION: _kit.ENGINE_VERSION,
    AIRPORTS,
    AIRLINES,
    RATES,
    haversineKm,
    calculateClaim,
    evaluateRaw,
    checkReviewDue,
    buildClaimLetter
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.UK261Engine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
