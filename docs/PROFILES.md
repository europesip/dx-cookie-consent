# Jurisdiction profiles (0.4.0)

*[Español](PERFILES.md)*

> **Not legal advice.** The profiles are technical starting points built from the public texts listed below. Each site
> owner must review the profile, the texts, the cookie list and the retention periods with their legal counsel.
> Laws and guidance change; check the sources before going live.

A **profile** is the legal model of a region: whether non-essential cookies need prior consent (opt-in), are on until
the visitor opts out (opt-out) or only need information (notice); the default state of each category; the required UI
elements; the re-ask period; the recommended retention of the proof; and the Google Consent Mode defaults. **Language is
independent from jurisdiction**: an Arabic page is not necessarily for Saudi Arabia, and any profile works in any language.

| Profile | Region | Model | Before the decision | First-layer UI | GPC | Re-ask | Proof (recommended) | Main sources |
|---|---|---|---|---|---|---|---|---|
| `eu-gdpr` (default) | EU / EEA, Switzerland | opt-in | nothing non-essential; Consent Mode denied | Reject all = Accept all, Configure | not needed | 24 months | 3 years | GDPR (EU 2016/679) arts. 4(11), 7; ePrivacy Directive 2002/58/EC art. 5(3); EDPB Guidelines 05/2020 and 2/2023; Spanish AEPD cookie guide (2023) |
| `uk` | United Kingdom | opt-in | nothing non-essential | Reject all = Accept all, Configure | not needed | 24 months | 3 years | UK GDPR and Data Protection Act 2018; PECR 2003 reg. 6; ICO guidance on storage and access technologies; Data (Use and Access) Act 2025 (limited new exemptions, check commencement) |
| `us-opt-out` | United States (California and other state laws) | opt-out | analytics and marketing on; Consent Mode granted (denied with GPC) | «Do Not Sell or Share My Personal Information», OK, Configure; floating «Your Privacy Choices» | honoured: sale/sharing categories off, Consent Mode denied | 12 months | 2 years | CCPA as amended by CPRA (Cal. Civ. Code §1798.120, §1798.135); CCPA Regulations 11 CCR §7013, §7025 (opt-out preference signals, GPC), §7026; Colorado, Connecticut, Texas, Oregon and other state privacy acts (universal opt-out mechanisms) |
| `ksa-pdpl` | Saudi Arabia | opt-in | nothing non-essential | Reject all = Accept all, Configure + international transfer notice | not needed | 24 months | 3 years | Personal Data Protection Law (Royal Decree M/19, 1443H, amended M/148, 1444H), its Implementing Regulation and the Regulation on Personal Data Transfer outside the Kingdom (SDAIA) |
| `uae` | United Arab Emirates (federal; DIFC and ADGM are GDPR-like) | opt-in | nothing non-essential | Reject all = Accept all, Configure + international transfer notice | not needed | 24 months | 3 years | Federal Decree-Law No. 45 of 2021 (PDPL); DIFC Data Protection Law No. 5 of 2020; ADGM Data Protection Regulations 2021 |
| `brazil-lgpd` | Brazil | opt-in | nothing non-essential | Reject all = Accept all, Configure (Portuguese texts included) | not needed | 24 months | 3 years | LGPD, Law 13.709/2018; ANPD cookie guidance (Guia orientativo, 2022) |
| `notice-only` | sites or regions where information is enough | notice | everything on | OK, Configure | not used | 12 months | 1 year | site owner's decision |
| `custom` | any | any | from `profiles.custom` | per model | optional | `reaskDays` | `proofRetentionDays` | site owner's decision |

Opt-out profiles never store anything until the visitor acts: the default state is applied in memory
(`getConsent().implicit === true`). «Do Not Sell or Share» turns off the categories in `saleCategories` (analytics and
marketing by default), deletes their cookies and reloads the page. A footer link `<a href="#dxcc-do-not-sell">` or any
element with `data-dxcc-do-not-sell` does the same. «Limit the use of sensitive personal information» is not shown by
default (most marketing sites do not process sensitive data); add it as a custom category if needed.

## Configuration

```json
{ "jurisdiction": "eu-gdpr" }                       // one profile for every visitor (www.europesip.com)
{ "jurisdiction": "auto", "country": "US" }          // automatic: country filled in by the server (see below)
{ "jurisdiction": "custom", "profiles": { "custom": { "model": "opt-in", "reject": true, "transferNotice": true, "reaskDays": 365 } } }
{ "countryProfiles": { "CA": "eu-gdpr", "MX": "eu-gdpr" }, "fallbackProfile": "eu-gdpr" }
{ "googleConsentMode": { "regions": [ { "region": ["US"], "profile": "us-opt-out" } ] } }
```

`googleConsentMode.regions` emits region-specific `gtag('consent', 'default', {..., region: [...]})` commands, so one
configuration can serve several regions even when the page does not know the visitor's country (Google applies the
default of the visitor's region). The profile chosen is stored in the consent cookie (`p`) and sent to the consent
service, which keeps it in the record (`consent_record.profile`, plus `gpc`). A stored decision taken under another
profile is asked again.

## Automatic selection by country (`jurisdiction: "auto"`)

The module never looks up IP addresses itself. The country comes, in this order, from `config.country`,
`<meta name="dxcc-country" content="US">`, `<html data-dxcc-country="US">`, or `countryEndpoint` (asynchronous:
the page starts with `fallbackProfile` and switches when the answer arrives). Unknown country → `fallbackProfile`
(`eu-gdpr`, the strictest).

The consent service answers `GET /consent/country` with `{"country": "US"}` from the header named in `COUNTRY_HEADER`:

| Edge | Header | Notes |
|---|---|---|
| Cloudflare | `CF-IPCountry` | enable «IP Geolocation»; `XX` = unknown, `T1` = Tor (both treated as unknown) |
| Amazon CloudFront | `CloudFront-Viewer-Country` | add it to the origin request policy |
| Akamai | `X-Akamai-Edgescape` (`country_code=US`) | map it to a simple header such as `X-Country-Code` in the property |
| Azure Front Door / Google Cloud LB | custom header with the country variable | e.g. `X-Client-Geo-Location: {client_region}` (GCLB) |
| Traefik | no built-in GeoIP | set the header in the CDN in front of it, or use a Traefik plugin with a database whose licence you accept (MaxMind GeoLite2 has its own EULA; DB-IP Lite is CC BY 4.0). This project does not bundle any GeoIP database |

Expose `GET /consent/country` with an extra route (`Path(/consent/country) && Method(GET)`) only if you use it. With
HCL DX you can also render the meta tag server-side if your theme can read request headers.
