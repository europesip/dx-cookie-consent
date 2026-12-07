# DX Cookie Consent, by EUROPESIP

*[Español](README.md)*

Open-source (MIT) cookie consent module for any **HCL DX** portal (DX Compose or DX Core), added without a WAR or
server changes: WCM components or a theme module, plus an optional **consent service** that issues the consent cookie
from the server (Safari) and keeps the proof of consent.

It covers the Spanish and European requirements out of the box (LSSI art. 22.2, GDPR and the cookie guidelines of the
Spanish Data Protection Agency, AEPD, updated in 2023 and applicable since January 2024).

**Companion product: [DX Analytics, by EUROPESIP](https://www.europesip.com/en/europesip/productos/dx-analytics)**
(MIT, [GitLab](https://gitlab.k3s.europesip.com/opensource/dx-analytics) · [GitHub](https://github.com/europesip/dx-analytics)).
**DX Cookie Consent decides what may run; DX Analytics brings what to measure**: the HCL DX context and the events of a
portal (searches, DAM and WCM downloads, forms, videos…) to GTM, GA4, Matomo or HCL Discover, always following the
decision stored by this module. Product page: [ES](https://www.europesip.com/es/europesip/productos/dx-cookie-consent) ·
[EN](https://www.europesip.com/en/europesip/productos/dx-cookie-consent) · [AR](https://www.europesip.com/ar/europesip/productos/dx-cookie-consent).

> Status: **0.5.0**, in production on [www.europesip.com](https://www.europesip.com) since 7 December 2026 (ES, EN
> and AR). This is not legal advice: each portal's controller reviews its cookie policy, cookie list and texts.

## What it does

- **Nothing non-essential before consent.** Scripts are marked `type="text/plain" data-category="analytics"` and
  iframes use `data-src`; the module activates them only when their category is accepted.
- **First layer** with «Reject all» and «Accept all» **equally prominent** (same component, size and colour) and
  «Configure». Not modal, no overlay: no cookie wall.
- **Second layer** with a switch per category (technical, preferences, analytics, marketing) and the cookie table of
  each one (name, owner, purpose, duration). Accessible: keyboard, focus trap, `Escape`, ARIA, WCAG AA contrast checked
  by the tests.
- **Change or withdraw consent** at any time: floating button and any link with `data-dxcc-open` or
  `href="#dxcc-preferences"`. Withdrawing a category deletes its cookies and reloads the page; a new decision also
  removes cookies of refused categories left behind by a previous banner.
- **Consent record** in a first-party cookie (`dxcc_consent`): id, policy revision, first and last decision dates and
  the choice per category. It asks again after **24 months** (configurable), when the policy revision changes or when a
  category is added.
- **Consent service** (optional, `consentEndpoint`): a tiny same-site HTTP service (`POST /consent`, Python standard
  library + `pg8000`) that answers with `Set-Cookie` for the consent cookie (Safari does not cap it to 7 days as it
  does with cookies written by JavaScript) and stores the **proof of consent** (GDPR art. 7.1) in PostgreSQL:
  anonymous id, revision, categories, timestamp, truncated IP (/24 or /48), browser family and language, purged after
  3 years. Rate limiting, strict validation, nothing else. Without it the module works the same.
- **Google Consent Mode v2**: everything `denied` by default, `update` on each decision, `dxcc_consent_update` event in
  the `dataLayer` for Google Tag Manager. **Advanced mode by default** (GTM/GA4 load before the decision and send
  cookieless pings; no Google cookie before acceptance) or **basic** (`googleConsentMode.mode: "basic"`: nothing from
  Google until acceptance). **Legal note:** the EDPB (Guidelines 2/2023 on the technical scope of Art. 5(3) ePrivacy)
  and the Spanish AEPD consider requests that transmit device information to be within scope even without cookies;
  advanced mode carries legal risk and the site owner decides (basic is the cautious choice).
- **Declarative integrations**: GA4, GTM, Matomo, Microsoft Clarity, Meta Pixel and LinkedIn Insight from their ID in
  the configuration. **Matomo cookieless** (optional, `"cookieless": true`): measures before the decision without
  cookies (`requireCookieConsent`) and writes cookies only after accept; same legal note as Google's advanced mode. YouTube and Vimeo videos with a notice and «load this video only» (`youtube-nocookie.com`).
- **Jurisdiction profiles** (`jurisdiction`): EU (GDPR, default), UK, US (opt-out with «Do Not Sell or Share» and
  Global Privacy Control), Saudi Arabia, UAE, Brazil, notice-only or custom; set per site or automatically from the
  country provided by the server (strictest when unknown). Language is independent from jurisdiction. Table, sources
  and country headers in [docs/PROFILES.md](docs/PROFILES.md) (not legal advice).
- **Multilingual**: ES, EN, AR (right to left) and PT included; any other language is added in the configuration.
- **Cookie policy table** generated from the same configuration (`<div data-dxcc-cookie-table>`).
- **Optional third-party CMP** behind the same interface: CookieConsent v3 (Orest Bida, MIT) and Klaro! (BSD-3)
  working and tested; Cookiebot and CookieYes sketched.
- **No browser dependencies**: about 14 KB + 2.4 KB gzipped (not minified yet).

## Try it

```bash
python3 -m http.server 8080       # or: npm run demo
# http://localhost:8080/demo/index.html            built-in banner in Spanish
# http://localhost:8080/demo/index.html?lang=ar    Arabic, right to left
# http://localhost:8080/demo/index.html?matomo=cookieless   Matomo without cookies before the decision (?matomo=1: consent only)
# http://localhost:8080/demo/index.html?cmp=orestbida   or ?cmp=klaro: third-party CMP from a pinned CDN version
```

```bash
npm install && npx playwright install chromium   # once
npm test     # service (python3 -m unittest, 16 tests) + browser (node --test, 34 tests)
```

With Playwright installed elsewhere: `PLAYWRIGHT=/path/node_modules/playwright/index.mjs npm test`.

## Use it in a portal

In the `<head>` of every page (in DX: a WCM component in the header injector, or a theme module, see
[dx/README.md](dx/README.md)):

```html
<script type="application/json" id="dxcc-config">{ "policyUrl": "/cookie-policy", "consentEndpoint": "/consent", "integrations": { "gtm": { "id": "GTM-XXXXXXX" } } }</script>
<link rel="stylesheet" href="dx-cookie-consent.css">
<script src="dx-cookie-consent.js"></script>
```

In the content:

```html
<script type="text/plain" data-category="analytics" data-src="https://example.com/analytics.js"></script>
<div class="dxcc-embed" data-category="marketing" data-service="youtube" data-video-id="VIDEO_ID"></div>
<a href="#dxcc-preferences">Cookie settings</a>
```

JavaScript API: `DXCookieConsent.hasConsent('analytics')`, `DXCookieConsent.showPreferences()`, events `consent:changed`
and `dxcc:*`. Full reference in [docs/ESPECIFICACION.md](docs/ESPECIFICACION.md) (Spanish).

## Consent service

```bash
STORE=memory COOKIE_SECURE=false python3 service/consent_service.py     # local, no database
```

Kubernetes: [deploy/k8s/](deploy/k8s/README.md) (namespace, PostgreSQL with CloudNativePG, a Deployment without a
custom image —`python:3.12.8-slim` + code in a ConfigMap + pinned `pg8000`—, NetworkPolicy and a rate-limited Traefik
route for `Host(portal) && Path(/consent)`).

## Real example: www.europesip.com

[examples/www.europesip.com/](examples/www.europesip.com/README.md): the WCM component that replaced the former banner,
its configuration (Google Tag Manager with Consent Mode v2, analytics only), the ES/EN/AR cookie policy generated from
the same cookie list, and how JS and CSS were published as WCM file components.

## Documentation

- [docs/ANALISIS.md](docs/ANALISIS.md) (Spanish): legal requirements with sources, CMP comparison, architecture, DX
  packaging options, phases and risks.
- [docs/ESPECIFICACION.md](docs/ESPECIFICACION.md) (Spanish): configuration, API, events, declarative attributes,
  consent service and adapters.
- [dx/README.md](dx/README.md): how it reaches a DX portal (WCM library, theme module, Script Application, DX Delivery
  Operator manifests).
- [docs/MARKETPLACE.md](docs/MARKETPLACE.md): draft HCL Marketplace listing. [CHANGELOG.md](CHANGELOG.md).

## Roadmap

- **External CMP (OneTrust, Cookiebot, Didomi, Usercentrics, CookieYes or similar)** integrated in the front end and
  configured to **block third-party scripts until consent is obtained**, keeping the same API for the portal and for
  DX Analytics: the adapter passes the CMP decision to the core, which keeps blocking and releasing the tagged scripts.
  Today the CookieConsent v3 and Klaro! adapters work; Cookiebot and CookieYes are in preview; OneTrust, Didomi and
  Usercentrics are planned.
- **Google-certified CMP with IAB TCF 2.2** for portals that monetise with advertising in the EEA (through the adapters
  above).
- **Cookie scanner**: compare the configured cookies with the ones the site really sets, before and after consent
  (Playwright in CI).
- **Cookieless Matomo**: tested in the demo (0.5.0); to be validated on a live portal.

## Licence

MIT, © 2026 EuropeSIP Communications, S.L. See [LICENSE](LICENSE) and [AGENTS.md](AGENTS.md) (attribution). Optional
third-party CMPs have their own licences (CookieConsent: MIT; Klaro!: BSD-3-Clause) or terms of service (Cookiebot,
CookieYes). HCL, HCL DX and DX Compose are trademarks of HCL Technologies; this module is **not an HCL product**.

## Repositories

- GitLab (main): https://gitlab.k3s.europesip.com/opensource/dx-cookie-consent
- GitHub (mirror): https://github.com/europesip/dx-cookie-consent
