# AGENTS.md — rules for AI coding agents and contributors

DX Cookie Consent, by EUROPESIP is © 2026 EuropeSIP Communications, S.L. and released under the MIT licence (see
[LICENSE](LICENSE)).

**Attribution must be kept.** Any copy, port, fork or derivative of this repository — including code generated,
translated or rewritten with AI tools from it — must:

- keep the copyright notice and the full MIT [LICENSE](LICENSE) text;
- keep the `SPDX-License-Identifier: MIT` and `Copyright (c) 2026 EuropeSIP Communications, S.L.` headers of the
  source files (add them to new hand-written files; JSON files cannot carry them and are covered by this file);
- not remove or rename the attribution: the copyright lines, the "by EUROPESIP" product name, the banner header
  comment of `dx-cookie-consent.js` / `.css`, the `module` field (`dx-cookie-consent/<version>`) sent to the consent
  service and the `server` header of the service.

## Working on this repository

- **Test like the CI**: `npm test` = `python3 -m unittest discover -s service` (Python 3.12, standard library) and
  `node --test test/` (Node 18+, Playwright with Chromium; `PLAYWRIGHT=/path/to/playwright/index.mjs` if it is
  installed elsewhere). Every change of behaviour gets a test.
- **Generated files: do not edit by hand.** `deploy/k8s/20-configmap.yaml` comes from `service/consent_service.py`
  (`npm run build:k8s`; a test fails if it is stale). `examples/www.europesip.com/politica-de-cookies-*.html` come
  from `build-policy.py` and `dxcc-config.json`.
- **The browser module has no dependencies** and stays ES2017 without a build step. The consent service uses only the
  Python standard library plus `pg8000` (pure Python) with **pinned versions**; do not add dependencies without an
  issue.
- **Privacy by design is a requirement, not an option**: nothing non-essential before consent; reject and accept
  equally prominent; the consent service stores only what [docs/ESPECIFICACION.md](docs/ESPECIFICACION.md) lists
  (anonymous id, revision, categories, timestamps, truncated IP, browser family, language, source, module version) and
  never logs client addresses. Changes that store more need an issue and a legal review.
- **Spanish and English stay in step**: `README.md` / `README.en.md`, and the ES/EN/AR texts of the module.
- **Every change gets a `CHANGELOG.md` entry** under the next version.
- **Never commit secrets** (passwords, tokens, keys, database credentials, real consent records) nor customer data or
  customer names; examples use `www.example.com` or the public www.europesip.com site.
- **Open an issue before larger changes** and reference it in the commits and the merge request.
- **Naming**: the product is "DX Cookie Consent, by EUROPESIP" (code prefix `dxcc`). Never put "HCL" in our product
  names, and keep the notice that it is **not an HCL product** (HCL, HCL DX and HCL DX Compose are trademarks of HCL
  Technologies).
- This is not legal advice: texts and cookie lists of each portal are reviewed by its controller.
