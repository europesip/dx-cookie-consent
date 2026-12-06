# DX Cookie Consent, by EUROPESIP

Módulo de consentimiento de cookies, de código abierto (licencia MIT), que se añade a cualquier portal **HCL DX**
(DX Compose o DX Core) sin WAR ni cambios en el servidor: una librería WCM con dos componentes, o un módulo de tema.

Nace de lo que ya hace el aviso de cookies de www.europesip.com, empaquetado como producto reutilizable y
mejorado para cubrir de serie los requisitos españoles y europeos (LSSI art. 22.2, RGPD y la «Guía sobre el uso de las
cookies» de la AEPD, actualizada en 2023 y aplicable desde enero de 2024).

> Estado: **prueba de concepto 0.1.0**. Funciona en local con la demo y las pruebas automáticas; todavía no se ha
> desplegado en ningún portal. Este documento no es asesoramiento jurídico: la política de cookies y la lista de
> cookies de cada portal las revisa su responsable.

## Propuesta de nombre

| Nombre | Comentario |
|---|---|
| **DX Cookie Consent, by EUROPESIP** (recomendado) | Dice exactamente lo que hace; es lo que se busca en el HCL Marketplace y en Google. Prefijo de código `dxcc`. |
| DX Consent Manager, by EUROPESIP | Más amplio (sirve si más adelante gestiona otros consentimientos: newsletter, formularios). Suena a CMP comercial. |
| DX Privacy Banner, by EUROPESIP | Corto y visual, pero se queda en el banner y no transmite la parte de Consent Mode, registro y bloqueo. |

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
  (configurable), al cambiar la revisión de la política o al añadir una categoría. Envío opcional a un servicio de
  registro (`logEndpoint`) para poder demostrar el consentimiento (RGPD art. 7.1).
- **Google Consent Mode v2**: todo `denied` por defecto en el `<head>`, `update` al decidir, evento
  `dxcc_consent_update` en el `dataLayer` para Google Tag Manager.
- **Integraciones declarativas**: GA4, GTM, Matomo, Microsoft Clarity, Meta Pixel y LinkedIn Insight con solo poner su
  ID en la configuración. Vídeos de YouTube y Vimeo con aviso y «cargar solo este vídeo» (`youtube-nocookie.com`).
- **Multiidioma**: ES, EN y AR (de derecha a izquierda) incluidos; cualquier otro idioma se añade en la configuración.
  El idioma sale de `[Plugin:Locale]` de WCM, de `<html lang>` o de la URL.
- **Tabla de cookies de la política** generada desde la misma configuración (`<div data-dxcc-cookie-table>`): el banner
  y la política no se contradicen nunca.
- **CMP de terceros opcional** detrás de la misma interfaz: CookieConsent v3 (Orest Bida, MIT) y Klaro! (BSD-3)
  funcionando y probados; Cookiebot y CookieYes en boceto. El resto del portal no cambia: mismos atributos, mismos
  eventos, mismo Consent Mode.
- **Sin dependencias**: JavaScript y CSS propios, 13,5 KB + 2,4 KB comprimidos (sin minificar todavía).

## Probarlo

```bash
cd dx-cookie-consent
python3 -m http.server 8080       # o: npm run demo
# http://localhost:8080/demo/index.html            banner propio en español
# http://localhost:8080/demo/index.html?lang=ar    árabe, de derecha a izquierda
# http://localhost:8080/demo/index.html?cmp=orestbida   o ?cmp=klaro: CMP de terceros desde CDN con versión fija
```

La demo no hace seguimiento real: el ID de GA4 es ficticio y los «scripts de terceros» son ficheros locales de `demo/fake/`.

### Pruebas

```bash
npm test     # node --test test/  (Node 18+, Playwright con Chromium)
```

Las pruebas usan Playwright; por defecto `/home/andres/dx-video/node_modules/playwright/index.mjs`, o la ruta que se
indique en `PLAYWRIGHT=...`. Bloquean cualquier petición fuera del servidor local (salvo jsDelivr en las de CMP de
terceros, que se saltan sin Internet) y comprueban: estado inicial sin cookies ni scripts, igualdad de botones,
contraste, rechazo, aceptación, segunda capa con teclado, retirada con borrado de cookies, caducidad y revisión, árabe,
vídeo con un clic, tabla de la política, envío del registro y los dos adaptadores.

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

## Documentación

- [docs/ANALISIS.md](docs/ANALISIS.md): requisitos legales con fuentes, estado actual de www.europesip.com, comparativa de
  CMP, arquitectura, opciones de empaquetado en DX con la recomendación, fases y riesgos.
- [docs/ESPECIFICACION.md](docs/ESPECIFICACION.md): esquema de configuración, API JavaScript, eventos, atributos
  declarativos e interfaz de adaptadores.
- [dx/README.md](dx/README.md): cómo llega a un portal DX (librería WCM, módulo de tema, Script Application y
  manifiestos del DX Delivery Operator, en boceto).

## Estructura

```
src/dx-cookie-consent.js     núcleo (banner, almacenamiento, Consent Mode, bloqueo, integraciones, API)
src/dx-cookie-consent.css    estilos con prefijo dxcc- y variables CSS para el tema
src/adapters/                CookieConsent v3, Klaro!, Cookiebot (boceto), CookieYes (boceto)
demo/                        página de demostración y scripts de terceros falsos
test/                        pruebas extremo a extremo (node --test + Playwright)
dx/                          empaquetado para HCL DX (WCM, tema, Script Application, operador)
docs/                        análisis y especificación
```

## Licencia

MIT, © 2026 EuropeSIP Communications, S.L. Ver [LICENSE](LICENSE). Los CMP de terceros que se cargan de forma opcional
tienen sus propias licencias (CookieConsent: MIT; Klaro!: BSD-3-Clause) o condiciones de servicio (Cookiebot, CookieYes).
HCL, HCL DX y DX Compose son marcas de HCL Technologies; este módulo no es un producto de HCL.
