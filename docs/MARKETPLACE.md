# HCL Marketplace listing (draft, not submitted)

Draft for EUROPESIP to submit. Status: **not submitted**. Check the current Marketplace form fields and limits before
pasting; HCL reviews every listing.

## Title

**DX Cookie Consent, by EUROPESIP**

## Short description

- **EN** (≤ 160 chars): Open-source cookie consent for HCL DX: GDPR/ePrivacy banner, Google Consent Mode v2, ES/EN/AR,
  server-issued cookie and proof of consent.
- **ES** (≤ 160 caracteres): Consentimiento de cookies de código abierto para HCL DX: aviso RGPD/LSSI, Google Consent
  Mode v2, ES/EN/AR, cookie del servidor y prueba del consentimiento.

## Long description

### EN

DX Cookie Consent, by EUROPESIP adds a compliant cookie consent experience to any HCL DX portal (DX Compose or DX
Core) without a WAR, a custom image or server changes. It is delivered as WCM components (or a theme module) that the
portal team can edit, and an optional tiny consent service.

Nothing non-essential runs before consent: Google Tag Manager, Analytics, pixels, maps and videos stay blocked until
their category is accepted. The first layer shows «Reject all» and «Accept all» with equal prominence, as the European
data protection authorities require, and a second layer lets visitors choose by category and see every cookie with its
owner, purpose and duration. Visitors can change or withdraw consent at any time from a floating button or any link;
withdrawing deletes the cookies of that category.

Google Consent Mode v2 is built in (denied by default, updated on every decision), with declarative integrations for
GA4, GTM, Matomo, Microsoft Clarity, Meta Pixel and LinkedIn Insight, and click-to-load YouTube/Vimeo embeds. Spanish,
English and Arabic (right to left) are included; other languages are added in the configuration. The cookie table of
the policy page comes from the same configuration as the banner, so they never disagree.

The optional consent service (Python, PostgreSQL, Kubernetes manifests included) issues the consent cookie from the
server, so Safari keeps it, and stores the proof of consent required by GDPR art. 7.1 with privacy by design: anonymous
id, policy revision, categories, timestamp, truncated IP and browser family only, purged after three years.

Already in production on www.europesip.com. Licensed under AGPL-3.0; source code, tests and documentation on GitLab and GitHub.
If a portal needs a commercial CMP (for example a Google-certified TCF CMP), adapters keep the same API: CookieConsent
v3 and Klaro! are supported, Cookiebot and CookieYes are in preview.

### ES

DX Cookie Consent, by EUROPESIP añade a cualquier portal HCL DX (DX Compose o DX Core) un consentimiento de cookies
conforme a la normativa, sin WAR, sin imagen propia y sin cambios en el servidor. Se entrega como componentes WCM (o un
módulo de tema) que el equipo del portal puede editar, y un servicio de consentimiento pequeño y opcional.

Nada que no sea imprescindible se ejecuta antes del consentimiento: Google Tag Manager, Analytics, píxeles, mapas y
vídeos quedan bloqueados hasta que se acepta su categoría. La primera capa muestra «Rechazar todas» y «Aceptar todas»
con la misma visibilidad, como piden las autoridades europeas de protección de datos, y la segunda permite elegir por
categorías y ver cada cookie con su titular, finalidad y duración. El visitante puede cambiar o retirar el
consentimiento en cualquier momento desde un botón flotante o cualquier enlace; al retirarlo se borran las cookies de
esa categoría.

Incluye Google Consent Mode v2 (denegado por defecto y actualizado en cada decisión), integraciones declarativas para
GA4, GTM, Matomo, Microsoft Clarity, Meta Pixel y LinkedIn Insight, y vídeos de YouTube/Vimeo que se cargan con un
clic. Trae español, inglés y árabe (de derecha a izquierda); otros idiomas se añaden en la configuración. La tabla de
cookies de la política sale de la misma configuración que el aviso, así que nunca se contradicen.

El servicio de consentimiento opcional (Python, PostgreSQL, manifiestos de Kubernetes incluidos) emite la cookie desde
el servidor, para que Safari la conserve, y guarda la prueba del consentimiento que exige el art. 7.1 del RGPD con
privacidad desde el diseño: identificador anónimo, revisión de la política, categorías, fecha, IP truncada y familia
del navegador, con borrado a los tres años.

Ya en producción en www.europesip.com. Licencia AGPL-3.0; código, pruebas y documentación en GitLab y GitHub. Si un portal
necesita una CMP comercial (por ejemplo, una CMP certificada por Google con TCF), los adaptadores mantienen la misma API:
CookieConsent v3 y Klaro! funcionan; Cookiebot y CookieYes, en vista previa.

## Features

- Equal «Reject all» / «Accept all» first layer, no cookie wall; granular second layer with cookie tables.
- Blocks scripts, iframes and embeds until consent (`data-category`), including content added later by portlets and
  Script Applications.
- Google Consent Mode v2 (basic mode) and `dataLayer` events for GTM.
- Change or withdraw consent at any time; cookies of withdrawn categories are deleted.
- Re-asks after 24 months, when the policy revision changes or when a category is added.
- Optional consent service: server-issued cookie (Safari ITP) and proof of consent in PostgreSQL, 3-year retention.
- ES / EN / AR (RTL) built in; accessible (keyboard, focus trap, ARIA, WCAG AA contrast).
- Optional adapters for third-party CMPs behind the same API.
- No browser dependencies; 33 automated tests (Playwright and Python).

## Product details

| Field | Value |
|---|---|
| Publisher | EuropeSIP Communications, S.L. (EUROPESIP), HCL Business Partner |
| Version | 0.2.0 |
| Licence | AGPL-3.0-only (open source); releases up to 0.4.0 under MIT |
| Price | No licence fee; subscription and services from EUROPESIP on request |
| HCL products | HCL DX Compose (CF239 tested), HCL Digital Experience 9.5 (DX Core) |
| Category | Digital Experience · Compliance / Privacy · Add-ons |
| Languages | Spanish, English, Arabic (extensible) |
| Requirements | Theme with a head or footer injector (BluePrint, Woodburn Studio) or a theme module; for the consent service, any Kubernetes or container platform with PostgreSQL |
| Support | Community (GitLab issues); professional services from EUROPESIP |
| Not an HCL product | HCL, HCL DX and HCL DX Compose are trademarks of HCL Technologies |

## Links

- Source (GitLab): https://gitlab.k3s.europesip.com/opensource/dx-cookie-consent
- Mirror (GitHub): https://github.com/europesip/dx-cookie-consent
- Live example: https://www.europesip.com (cookie policy: https://www.europesip.com/en/europesip/politica-de-cookies)
- Documentation: README.en.md, docs/ESPECIFICACION.md, deploy/k8s/README.md, examples/www.europesip.com/README.md
- Contact: info@europesip.com

## Screenshots to capture (1280×800, UI in English; Spanish versions optional)

1. First layer on www.europesip.com/en/ with equal «Reject all» / «Accept all» buttons.
2. Second layer (preferences) with the analytics switch and the open cookie table.
3. Arabic page (right to left) with the banner.
4. Floating «Cookie settings» button after a decision.
5. Cookie policy page with the generated tables and the «Cookie settings» button.
6. Demo page with a blocked YouTube video and «Load this content only».
7. Optional: a terminal or database view of `consent_record` rows with truncated IPs (no real visitor data).
