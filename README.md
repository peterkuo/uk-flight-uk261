# UK261 Flight Claim Letter (`uk-flight-uk261`)

A 100% offline, zero-upload statutory flight delay and cancellation compensation calculator & formal airline claim letter generator for **United Kingdom (GB)** air passengers under **UK261** (with optional **EU261** € comparison). Keep 100% of your £220 / £350 / £520 statutory payout without paying 35% claim-agency fees.

- **Live site**: [https://peterkuo.github.io/uk-flight-uk261/](https://peterkuo.github.io/uk-flight-uk261/)
- **Public directory**: [https://peterkuo.github.io/webApps/](https://peterkuo.github.io/webApps/)
- **Region**: `GB` (United Kingdom — (A) region-specific statutory tool, currently `v001 · Beta` in `en-GB`).

## Features

- **Exact UK261 & EU261 Statutory Calculation**: Determines £220 / £350 / £520 (or €250 / €400 / €600) per passenger, including the 50% Article 7(2) reduction for 3–4 hour arrival delays on >3,500 km routes, cancellation notice windows (<7 days, 7–13 days, 14+ days), rerouting exemptions, and extraordinary circumstances checks.
- **Built-in Offline Airport Route Distance Helper**: Enter 3-letter IATA airport codes (over 110 UK, EEA, and long-haul airports included offline) to compute exact great-circle distance (km) per Article 7(4) and auto-classify intra-UK/EEA routes.
- **Formal British Claim Letter**: Generates a ready-to-send claim letter citing SI 2019/278, Regulation (EC) No 261/2004, *Jet2.com Ltd v Huzar* [2014] EWCA Civ 791, and *Lipton v BA CityFlyer Ltd* [2024] UKSC 24, with 1-tap Copy or `.txt` download.
- **Disclaimer**: Calculations and letter drafts are provided for local reference only and do not constitute formal legal advice.

## Privacy & Offline Use

- **Zero uploads**: All inputs and calculations run locally in your browser. Personal details (name, booking reference, flight number, email) are never uploaded and are never included in the anonymous `Share` estimate link.
- **Portable offline HTML**: Press `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy.
- **Page views**: On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/uk-flight-uk261/` with no URL parameters, fragments, or user input.

## Development

Use Node.js 22.15+ or 24+ and Git from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author & Licence

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
