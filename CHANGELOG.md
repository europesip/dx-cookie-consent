# Changelog

## 0.5.0 — 2026-12-07

- **Matomo cookieless mode** (opt-in, `integrations.matomo.cookieless: true`, issue #1): Matomo loads at page start
  with `requireCookieConsent` and measures without cookies before the decision; accepting `analytics` sends
  `setCookieConsentGiven` (on every page), rejecting or withdrawing sends `forgetCookieConsentGiven`. Default unchanged
  (Matomo only with consent). Same legal note as Google Consent Mode advanced.
- New API `isCookieless(name)` (Matomo cookieless, `gtm` / `ga4` in advanced mode), used by DX Analytics 0.2.0.
- Demo `?matomo=1` / `?matomo=cookieless` with a fake `matomo.js`; 2 new browser tests (36 browser + 16 service).
- README ES/EN: cross-links with the companion product DX Analytics, by EUROPESIP.

## 0.4.2 — 2026-12-07

- **Back to the MIT licence.** 0.4.1 was briefly published under AGPL-3.0; from 0.4.2 the project is MIT again
  (`LICENSE`, SPDX headers, `package.json`, README, AGENTS.md and the draft Marketplace listing). No functional changes.

## 0.4.1 — 2026-12-07

- **Licence change: AGPL-3.0-only** (was MIT). `LICENSE` with the full AGPL-3.0 text, SPDX headers
  `AGPL-3.0-only` in every source file, `package.json`, README ES/EN (with what it means for HCL DX customers),
  AGENTS.md and the draft HCL Marketplace listing. Releases up to and including 0.4.0 remain available under MIT.
- No functional changes.

## 0.4.0 — 2026-12-07

- **Jurisdiction profiles** (`jurisdiction`): `eu-gdpr` (default, unchanged behaviour), `uk`, `us-opt-out` (CCPA/CPRA
  and state laws: on by default, «Do Not Sell or Share My Personal Information», «Your Privacy Choices», Global Privacy
  Control honoured), `ksa-pdpl` and `uae` (opt-in with an international transfer notice), `brazil-lgpd` (opt-in,
  Portuguese texts), `notice-only` and `custom` (`profiles`). Each profile sets the legal model, default categories,
  first-layer buttons, re-ask period and recommended proof retention. Language stays independent from jurisdiction.
- `jurisdiction: "auto"` by visitor country from `country`, `<meta name="dxcc-country">`, `<html data-dxcc-country>`
  or `countryEndpoint`; unknown → `fallbackProfile` (`eu-gdpr`). No GeoIP database is bundled.
- Consent Mode: defaults follow the profile; `googleConsentMode.regions` emits region-specific defaults.
- Portuguese (pt) texts. New API: `getJurisdiction()`, `setJurisdiction()`, `doNotSell()`, `acceptDefaults()`.
- Consent service: stores `profile` and `gpc` (also from the `Sec-GPC` header), cookie field `p`, new actions `ok`
  and `do_not_sell`, optional `GET /consent/country` from `COUNTRY_HEADER`.
- Docs: `docs/PROFILES.md` / `docs/PERFILES.md` with the regional table and sources (not legal advice).
- Tests: 16 service + 34 browser tests (12 new for the profiles).

## 0.3.0 — 2026-12-07

- **Google Consent Mode v2 advanced mode**, new option `googleConsentMode.mode` (`"advanced"` by default, or
  `"basic"`). Advanced: the `gtm` and `ga4` integrations load at page start after `consent default` (analytics and ad
  signals denied, `wait_for_update` 500 ms, region-agnostic) and send cookieless pings; accepting sends `update`
  granted, rejecting keeps them denied, withdrawing deletes `_ga*` and the page returns to denied. Other integrations
  and declarative scripts still wait for consent. Basic keeps the 0.2.0 behaviour.
- Legal note in README and specification: the EDPB (Guidelines 2/2023 on Art. 5(3) ePrivacy) and the AEPD consider
  cookieless requests that transmit device information to be in scope; advanced mode carries legal risk and the site
  owner decides.
- www.europesip.com switched to advanced mode; cookie policy revision 3 discloses the cookieless measurement.
- Tests: 3 new browser tests (advanced default, advanced withdrawal, basic); the demo accepts `?gcm=basic|advanced`.

## 0.2.0 — 2026-12-07

- **Consent service** (`service/consent_service.py`): `POST /consent` receives each decision, answers with
  `Set-Cookie` for the consent cookie (server-issued, so Safari ITP does not cap it to 7 days; `Secure`,
  `SameSite=Lax`, readable by the script, `Max-Age` up to the 24-month re-ask date and at most 400 days) and stores
  the proof of consent in PostgreSQL (anonymous id, revision, categories, timestamps, IP truncated to /24 or /48,
  browser family, language). Daily purge after 3 years, rate limiting per client, strict validation, `Origin` and
  `Sec-Fetch-Site` checks, 4 KB body limit, health and readiness probes. Standard library + `pg8000` (pinned).
- Module: new options `consentEndpoint` and `consentRefreshDays`, event `dxcc:stored`, field `k` in the cookie. With
  the endpoint the script no longer rewrites the cookie on every visit; it asks the service to re-issue it.
- Module: a new decision also deletes cookies of refused categories left behind by a previous banner or tag.
- Kubernetes manifests (`deploy/k8s/`): namespace with cost labels, CloudNativePG database, Deployment without a custom
  image, NetworkPolicy, Traefik IngressRoute with rate limit and body limit.
- Real deployment on www.europesip.com (`examples/www.europesip.com/`): replaces the former banner, GTM with Consent
  Mode v2 default denied, ES/EN/AR, new cookie policy generated from the same cookie list (policy revision 2).
- Tests: 14 service tests (Python) and 19 browser tests (4 new: server-issued cookie, refresh through the service,
  service down, cleanup of refused categories). Playwright is now a dev dependency (or `PLAYWRIGHT=`).
- Repository: AGENTS.md, SPDX headers, English README, draft HCL Marketplace listing.

## 0.1.0 — 2026-12-07

- Proof of concept: core module, built-in two-layer banner, consent record, Consent Mode v2, declarative blocking,
  video placeholders, ES/EN/AR, CMP adapters (CookieConsent v3, Klaro!; Cookiebot and CookieYes sketched), demo and 15
  end-to-end tests, analysis, specification and HCL DX packaging sketches.
