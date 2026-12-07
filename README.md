# DX Cookie Consent, by EUROPESIP

*[English](README.en.md)*

Módulo de consentimiento de cookies, de código abierto (licencia MIT), que se añade a cualquier portal **HCL DX**
(DX Compose o DX Core) sin WAR ni cambios en el servidor: componentes WCM o un módulo de tema, y un **servicio de
consentimiento** opcional que emite la cookie desde el servidor (Safari) y guarda la prueba del consentimiento.

Cubre de serie los requisitos españoles y europeos (LSSI art. 22.2, RGPD y la «Guía sobre el uso de las cookies» de la
AEPD, actualizada en 2023 y aplicable desde enero de 2024).

**Producto complementario: [DX Analytics, by EUROPESIP](https://www.europesip.com/es/europesip/productos/dx-analytics)**
(MIT, [GitLab](https://gitlab.k3s.europesip.com/opensource/dx-analytics) · [GitHub](https://github.com/europesip/dx-analytics)).
**DX Cookie Consent decide qué puede ejecutarse; DX Analytics aporta qué medir**: el contexto de HCL DX y los eventos
propios de un portal (búsquedas, descargas de DAM y WCM, formularios, vídeos…) hacia GTM, GA4, Matomo o HCL Discover,
siempre según la decisión que guarda este módulo. Página del producto: [ES](https://www.europesip.com/es/europesip/productos/dx-cookie-consent) ·
[EN](https://www.europesip.com/en/europesip/productos/dx-cookie-consent) · [AR](https://www.europesip.com/ar/europesip/productos/dx-cookie-consent).

> Estado: **0.5.0**, en producción en [www.europesip.com](https://www.europesip.com) desde el 7 de diciembre de 2026
> (ES, EN y AR). Este documento no es asesoramiento jurídico: la política de cookies y la lista de cookies de cada
> portal las revisa su responsable.

## Qué hace

- **Nada no esencial antes del consentimiento.** Los scripts se marcan con `type="text/plain" data-category="analytics"`
  y los iframes con `data-src`; el módulo los activa solo cuando su categoría está aceptada.
- **Primera capa** con «Rechazar todas» y «Aceptar todas» **iguales** (mismo componente, tamaño y color) y «Configurar».
  No es modal ni tapa la página: no hay muro de cookies.
- **Segunda capa** con un interruptor por categoría (técnicas, preferencias, analíticas, marketing) y la tabla de
  cookies de cada una (nombre, titular, finalidad, duración). Accesible: teclado, foco atrapado, `Escape`, ARIA,
  contraste WCAG AA comprobado en las pruebas.
- **Retirar o cambiar el consentimiento** en cualquier momento: botón flotante «Cookies» y cualquier enlace con
  `data-dxcc-open` o `href="#dxcc-preferences"` (pie de página). Al retirar una categoría borra sus cookies y recarga.
- **Registro del consentimiento** en una cookie propia (`dxcc_consent`) con identificador, revisión de la política,
  fecha de la primera decisión y de la última, y la elección por categoría. Vuelve a preguntar a los **24 meses**
  (configurable), al cambiar la revisión de la política o al añadir una categoría.
- **Servicio de consentimiento** (opcional, `consentEndpoint`): un servicio HTTP pequeño en el mismo sitio
  (`POST /consent`, Python con la librería estándar y `pg8000`) que devuelve la cookie con `Set-Cookie` (Safari no la
  recorta a 7 días como las escritas desde JavaScript) y guarda la **prueba del consentimiento** (RGPD art. 7.1) en
  PostgreSQL: identificador anónimo, revisión, categorías, fecha, IP truncada (/24 o /48), familia del navegador e
  idioma, con borrado automático a los 3 años. Límite de peticiones, validación estricta y nada más que eso. Si no
  está, el módulo funciona igual.
- **Google Consent Mode v2**: todo `denied` por defecto, `update` al decidir, evento `dxcc_consent_update` en el
  `dataLayer` para Google Tag Manager. Modo **avanzado por defecto** (GTM/GA4 se cargan antes de decidir y envían pings
  sin cookies; ninguna cookie de Google antes de aceptar) o **básico** (`googleConsentMode.mode: "basic"`: nada de
  Google hasta aceptar). **Nota legal:** el CEPD (Directrices 2/2023 sobre el art. 5.3 ePrivacy) y la AEPD consideran
  que las peticiones que transmiten información del dispositivo, aunque no usen cookies, requieren consentimiento; el
  modo avanzado tiene riesgo legal y lo decide el responsable del sitio (ver
  [ESPECIFICACION 2.2.1](docs/ESPECIFICACION.md#221-modo-avanzado-y-modo-básico)).
- **Integraciones declarativas**: GA4, GTM, Matomo, Microsoft Clarity, Meta Pixel y LinkedIn Insight con solo poner su
  ID en la configuración. **Matomo sin cookies** (opcional, `"cookieless": true`): mide antes de decidir sin cookies
  (`requireCookieConsent`) y solo escribe cookies al aceptar; mismo aviso legal que el modo avanzado de Google. Vídeos de YouTube y Vimeo con aviso y «cargar solo este vídeo» (`youtube-nocookie.com`).
- **Perfiles por jurisdicción** (`jurisdiction`): UE (RGPD, por defecto), Reino Unido, EE. UU. (opt-out con «Do Not
  Sell or Share» y Global Privacy Control), Arabia Saudí, Emiratos, Brasil, solo aviso o propio; manual o automático
  por el país que indique el servidor (con el más estricto si no se sabe). El idioma es independiente de la
  jurisdicción. Tabla, fuentes y cabeceras de país en [docs/PERFILES.md](docs/PERFILES.md) (no es asesoramiento jurídico).
- **Multiidioma**: ES, EN, AR (de derecha a izquierda) y PT incluidos; cualquier otro idioma se añade en la configuración.
  El idioma sale de `[Plugin:Locale]` de WCM, de `<html lang>` o de la URL.
- **Tabla de cookies de la política** generada desde la misma configuración (`<div data-dxcc-cookie-table>`): el banner
  y la política no se contradicen nunca.
- **CMP de terceros opcional** detrás de la misma interfaz: CookieConsent v3 (Orest Bida, MIT) y Klaro! (BSD-3)
  funcionando y probados; Cookiebot y CookieYes en boceto. El resto del portal no cambia: mismos atributos, mismos
  eventos, mismo Consent Mode.
- **Sin dependencias** en el navegador: JavaScript y CSS propios, unos 14 KB + 2,4 KB comprimidos (sin minificar todavía).

## Probarlo

```bash
cd dx-cookie-consent
python3 -m http.server 8080       # o: npm run demo
# http://localhost:8080/demo/index.html            banner propio en español
# http://localhost:8080/demo/index.html?lang=ar    árabe, de derecha a izquierda
# http://localhost:8080/demo/index.html?matomo=cookieless   Matomo sin cookies antes de decidir (?matomo=1: solo con consentimiento)
# http://localhost:8080/demo/index.html?cmp=orestbida   o ?cmp=klaro: CMP de terceros desde CDN con versión fija
```

La demo no hace seguimiento real: el ID de GA4 es ficticio y los «scripts de terceros» son ficheros locales de `demo/fake/`.

### Pruebas

```bash
npm install && npx playwright install chromium   # una vez
npm test     # servicio (python3 -m unittest, 16 pruebas) + navegador (node --test, 34 pruebas)
```

Con Playwright instalado en otra ruta: `PLAYWRIGHT=/ruta/node_modules/playwright/index.mjs npm test`. Las pruebas del
navegador arrancan el servicio de consentimiento real (`STORE=memory`), bloquean cualquier petición fuera del servidor
local (salvo jsDelivr en las de CMP de terceros, que se saltan sin Internet) y comprueban: estado inicial sin cookies ni
scripts, igualdad de botones, contraste, rechazo, aceptación, segunda capa con teclado, retirada con borrado de cookies,
caducidad y revisión, árabe, vídeo con un clic, tabla de la política, registro, los dos adaptadores, la cookie emitida
por el servicio, su renovación, el funcionamiento sin servicio y el borrado de cookies que dejó un aviso anterior.

## Usarlo en un portal

En el `<head>` de todas las páginas (en DX: componente WCM `dxcc-head` o módulo de tema, ver [dx/README.md](dx/README.md)):

```html
<script type="application/json" id="dxcc-config">{ "policyUrl": "/politica-de-cookies", "integrations": { "gtm": { "id": "GTM-XXXXXXX" } } }</script>
<link rel="stylesheet" href="dx-cookie-consent.css">
<script src="dx-cookie-consent.js"></script>
```

En el contenido:

```html
<script type="text/plain" data-category="analytics" data-src="https://ejemplo.com/analitica.js"></script>
<div class="dxcc-embed" data-category="marketing" data-service="youtube" data-video-id="ID_DEL_VIDEO"></div>
<a href="#dxcc-preferences">Configurar cookies</a>
```

Y en JavaScript:

```js
DXCookieConsent.hasConsent('analytics');           // true / false
document.addEventListener('consent:changed', (e) => console.log(e.detail.consent));
DXCookieConsent.showPreferences();
```

## Servicio de consentimiento

```bash
STORE=memory COOKIE_SECURE=false python3 service/consent_service.py     # local, sin base de datos
```

En Kubernetes: [deploy/k8s/](deploy/k8s/README.md) (namespace, PostgreSQL con CloudNativePG, Deployment sin imagen
propia —`python:3.12.8-slim` + código en un ConfigMap + `pg8000` con versión fija—, NetworkPolicy y ruta de Traefik con
límite de peticiones para `Host(portal) && Path(/consent)`). En el portal: `"consentEndpoint": "/consent"` en la
configuración. API y datos que guarda: [docs/ESPECIFICACION.md](docs/ESPECIFICACION.md#61-servicio-de-consentimiento-consentendpoint).

## Ejemplo real: www.europesip.com

[examples/www.europesip.com/](examples/www.europesip.com/README.md): el componente WCM que sustituyó al aviso anterior
(inyectado en el pie por el tema), su configuración (Google Tag Manager con Consent Mode v2, solo analíticas), la
política de cookies en ES/EN/AR generada desde la misma lista de cookies y cómo se publicaron JS y CSS como componentes
de fichero de WCM.

## Documentación

- [docs/ANALISIS.md](docs/ANALISIS.md): requisitos legales con fuentes, estado actual de www.europesip.com, comparativa de
  CMP, arquitectura, opciones de empaquetado en DX con la recomendación, fases y riesgos.
- [docs/ESPECIFICACION.md](docs/ESPECIFICACION.md): esquema de configuración, API JavaScript, eventos, atributos
  declarativos, servicio de consentimiento e interfaz de adaptadores.
- [docs/MARKETPLACE.md](docs/MARKETPLACE.md): borrador de la ficha para el HCL Marketplace.
- [CHANGELOG.md](CHANGELOG.md): cambios por versión.
- [dx/README.md](dx/README.md): cómo llega a un portal DX (librería WCM, módulo de tema, Script Application y
  manifiestos del DX Delivery Operator, en boceto).

## Estructura

```
src/dx-cookie-consent.js     núcleo (banner, almacenamiento, Consent Mode, bloqueo, integraciones, API)
src/dx-cookie-consent.css    estilos con prefijo dxcc- y variables CSS para el tema
src/adapters/                CookieConsent v3, Klaro!, Cookiebot (boceto), CookieYes (boceto)
service/                     servicio de consentimiento (Python) y sus pruebas
deploy/k8s/                  manifiestos de Kubernetes del servicio (CNPG, Deployment, Traefik)
examples/www.europesip.com/  despliegue real: componente WCM, configuración y política de cookies
demo/                        página de demostración y scripts de terceros falsos
test/                        pruebas extremo a extremo (node --test + Playwright)
dx/                          empaquetado para HCL DX (WCM, tema, Script Application, operador)
docs/                        análisis y especificación
```

## Hoja de ruta

- **CMP externa (OneTrust, Cookiebot, Didomi, Usercentrics, CookieYes o similar)** integrada en el front-end y configurada
  para **bloquear los scripts de terceros hasta obtener el consentimiento**, con la misma API para el portal y para
  DX Analytics: el adaptador traslada la decisión de la CMP al núcleo, que sigue bloqueando y desbloqueando los scripts
  marcados. Hoy funcionan los adaptadores de CookieConsent v3 y Klaro!; Cookiebot y CookieYes están en vista previa;
  OneTrust, Didomi y Usercentrics, previstos.
- **CMP certificada por Google con IAB TCF 2.2** para portales que monetizan con publicidad en el Espacio Económico
  Europeo (vía los adaptadores anteriores).
- **Escáner de cookies**: comparar las cookies configuradas con las que el sitio crea de verdad, antes y después del
  consentimiento (Playwright en CI).
- **Matomo sin cookies**: probado en la demo (0.5.0); pendiente de validar en un portal real.

## Licencia

MIT, © 2026 EuropeSIP Communications, S.L. Ver [LICENSE](LICENSE) y [AGENTS.md](AGENTS.md) (atribución). Los CMP de terceros que se cargan de forma opcional
tienen sus propias licencias (CookieConsent: MIT; Klaro!: BSD-3-Clause) o condiciones de servicio (Cookiebot, CookieYes).
HCL, HCL DX y DX Compose son marcas de HCL Technologies; este módulo no es un producto de HCL.

## Repositorios

- GitLab (principal): https://gitlab.k3s.europesip.com/opensource/dx-cookie-consent
- GitHub (réplica): https://github.com/europesip/dx-cookie-consent
