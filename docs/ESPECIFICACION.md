# DX Cookie Consent, by EUROPESIP: especificación

Versión de la especificación: 0.1 (módulo 0.1.0). Prefijo de código, cookies, clases y eventos: `dxcc`.

## 1. Carga

```html
<head>
  <script type="application/json" id="dxcc-config">{ ... }</script>   <!-- opcional -->
  <script>window.DXCookieConsentConfig = { ... };</script>            <!-- opcional -->
  <link rel="stylesheet" href="dx-cookie-consent.css">
  <script src="dx-cookie-consent.js"></script>                        <!-- síncrono, en el head -->
  <script src="adapters/orestbida.js"></script>                       <!-- solo si se usa esa CMP -->
</head>
```

Orden de la configuración (cada una sobrescribe a la anterior): valores por defecto, JSON de `#dxcc-config`,
`window.DXCookieConsentConfig`, argumento de `DXCookieConsent.init(config)`. Si se indica `categories`, sustituye a las
categorías por defecto (la categoría `necessary` se añade siempre).

Arranque:

1. **Síncrono, al cargar el script:** configuración, Consent Mode `default` (todo `denied` salvo `security_storage`),
   lectura de `dxcc_consent` y, si es válida, aplicación inmediata (Consent Mode `update`, integraciones). Así GTM, si
   se carga después, ya ve el estado correcto.
2. **`DOMContentLoaded`:** `init()` con el adaptador elegido, banner si no hay decisión, procesado del DOM, tabla de la
   política y evento `dxcc:ready`. Con `autoInit: false` hay que llamar a `DXCookieConsent.init()`.

## 2. Esquema de configuración

| Clave | Tipo | Por defecto | Descripción |
|---|---|---|---|
| `autoInit` | boolean | `true` | Inicializa solo al cargar el DOM |
| `language` | string | `null` | Idioma forzado (en DX: `"[Plugin:Locale]"`). Si es `null` o desconocido: `<html lang>`, después el primer segmento de dos letras de la URL, después `defaultLanguage` |
| `defaultLanguage` | string | `"es"` | Idioma de reserva |
| `policyUrl` | string o `{idioma: url}` | `"/politica-de-cookies"` | Enlace a la política de cookies |
| `revision` | number | `1` | Versión de la política; al cambiarla se vuelve a preguntar a todos |
| `maxAgeDays` | number | `730` | Días tras la última decisión para volver a preguntar (la AEPD recomienda 24 meses como máximo; avisa en consola si se supera) |
| `cookie.name` | string | `"dxcc_consent"` | Nombre de la cookie de consentimiento |
| `cookie.domain` | string | `null` | Dominio (p. ej. `".ejemplo.com"` para compartir entre subdominios) |
| `cookie.path` | string | `"/"` | |
| `cookie.sameSite` | string | `"Lax"` | |
| `cookie.secure` | boolean | `null` | `null` = `Secure` si la página es HTTPS |
| `categories` | objeto | `necessary`, `preferences`, `analytics`, `marketing` | Ver 2.1 |
| `ui.floatingButton` | boolean | `true` | Botón flotante para cambiar la elección |
| `ui.floatingPosition` | `"left"` o `"right"` | `"left"` | Lado lógico (se invierte en RTL) |
| `ui.autoFocus` | boolean | `true` | Mueve el foco al banner cuando aparece |
| `ui.theme` | `"light"`, `"dark"`, `"auto"` | `"light"` | Juego de colores |
| `googleConsentMode.enabled` | boolean | `true` | Consent Mode v2 |
| `googleConsentMode.waitForUpdate` | number | `500` | `wait_for_update` en ms |
| `googleConsentMode.adsDataRedaction` | boolean | `true` | `ads_data_redaction` |
| `googleConsentMode.urlPassthrough` | boolean | `false` | `url_passthrough` |
| `googleConsentMode.mapping` | objeto | ver 2.2 | Señal de Google → categorías necesarias |
| `integrations` | objeto | `{}` | Ver 2.3 |
| `reloadOnWithdraw` | boolean | `true` | Recargar al retirar una categoría (los scripts ya ejecutados no se pueden descargar) |
| `logEndpoint` | string | `null` | URL a la que se envía cada decisión (ver 6) |
| `adapter.name` | string | `"builtin"` | `builtin`, `orestbida`, `klaro`, `cookiebot`, `cookieyes` o uno registrado |
| `adapter.*` | | | Opciones del adaptador (ver 7) |
| `texts.{idioma}.{clave}` | string | textos incluidos | Sustituye cualquier texto; ver 2.4 |

### 2.1 Categorías

```json
"categories": {
  "necessary":   { "readOnly": true, "cookies": [ ... ] },
  "preferences": { "cookies": [ ... ] },
  "analytics":   { "title": { "es": "Analíticas" }, "description": { "es": "..." }, "cookies": [ ... ] },
  "marketing":   { "cookies": [ ... ] }
}
```

- `readOnly: true`: siempre activa, sin interruptor («Siempre activas»).
- `title`, `description`: texto o `{idioma: texto}`; si faltan, se usan los textos incluidos de esa categoría.
- `cookies`: lista de cadenas o de objetos `{ "name", "provider", "purpose", "duration", "regex" }`. `provider`,
  `purpose` y `duration` admiten `{idioma: texto}`. `name` admite `*` (p. ej. `_ga_*`) y `regex` una expresión
  regular. Se usa para la tabla de la segunda capa, la tabla de la política y el borrado al retirar el consentimiento.
- Se pueden añadir categorías nuevas (p. ej. `"social"`); al añadirlas, los usuarios con una decisión anterior vuelven
  a ver el banner.

### 2.2 Consent Mode v2

Mapeo por defecto (una señal es `granted` si todas sus categorías están aceptadas):

| Señal | Categorías |
|---|---|
| `analytics_storage` | `analytics` |
| `ad_storage`, `ad_user_data`, `ad_personalization` | `marketing` |
| `functionality_storage`, `personalization_storage` | `preferences` |
| `security_storage` | siempre `granted` |

En cada decisión se envía también `{"event": "dxcc_consent_update", "dxcc_categories": {...}}` al `dataLayer`, para
usarlo como activador en GTM.

### 2.3 Integraciones

Se cargan una sola vez, cuando sus categorías están aceptadas. `category` sustituye la categoría por defecto y `src`
la URL del script (útil para GTM en servidor, un proxy propio o pruebas).

| Clave | Opciones | Categoría por defecto | Qué hace |
|---|---|---|---|
| `gtm` | `id`, `src` | `analytics` | `gtm.start` y `gtm.js?id=` |
| `ga4` | `id`, `config`, `src` | `analytics` | `gtag('js')`, `gtag('config', id, config)` y `gtag/js?id=` |
| `matomo` | `url`, `siteId`, `src` | `analytics` | `_paq` y `matomo.js` |
| `clarity` | `id`, `src` | `analytics` | `clarity('consentv2', ...)` y la etiqueta |
| `metaPixel` | `id`, `src` | `marketing` | `fbq('consent','grant')`, `init`, `PageView` |
| `linkedin` | `partnerId`, `src` | `marketing` | Insight Tag |

Ejemplo: `"integrations": { "gtm": { "id": "GTM-XXXXXXX" }, "clarity": { "id": "abcd1234", "category": ["analytics"] } }`

### 2.4 Textos

Claves: `bannerTitle`, `bannerText` (con `{policy}` donde va el enlace), `policyLinkText`, `acceptAll`, `rejectAll`,
`configure`, `prefsTitle`, `prefsIntro`, `save`, `close`, `alwaysOn`, `showCookies` (`{n}`), `colName`, `colProvider`,
`colPurpose`, `colDuration`, `floatingLabel`, `floatingAria`, `embedText` (`{service}`, `{category}`), `embedLoad`,
`embedAllow` (`{category}`), y `categories.{categoría}.title|description`. Incluidos: `es`, `en`, `ar`. Un idioma
nuevo se añade con `texts.fr = {...}` (las claves que falten salen en inglés). Siempre texto plano: nunca se
interpreta HTML.

## 3. Atributos declarativos

| Marcado | Efecto |
|---|---|
| `<script type="text/plain" data-category="analytics">…</script>` | Se ejecuta al aceptar `analytics` |
| `<script type="text/plain" data-category="marketing" data-src="URL">` | Se carga `URL` al aceptar (en orden, `async=false`). `data-type` para otro tipo (p. ej. `module`) |
| `data-category="analytics marketing"` | Exige todas las categorías indicadas |
| `<iframe data-category="marketing" data-src="URL" data-service="Mapas">` | Sin `src` hasta aceptar; mientras, aviso con «Cargar solo este contenido» y «Permitir…». También `img` y `video` |
| `<div class="dxcc-embed" data-category="marketing" data-service="youtube" data-video-id="ID" data-title="…" data-thumbnail="/local.jpg">` | Vídeo en `youtube-nocookie.com` (o `vimeo` con `dnt=1`) al aceptar o al hacer clic; la miniatura debe ser local |
| `[data-dxcc-open]`, `a[href="#dxcc-preferences"]` | Abre la segunda capa |
| `<div data-dxcc-cookie-table>` / `data-dxcc-cookie-table="analytics"` | Tabla de cookies para la página de política |

El contenido añadido después de la carga (portlets, Script Applications) se procesa con un `MutationObserver`.
Cargar un solo vídeo con «Cargar solo este contenido» no es una decisión de consentimiento: no se guarda nada.

## 4. API JavaScript (`window.DXCookieConsent`)

| Método | Devuelve | Descripción |
|---|---|---|
| `init(config?)` | `Promise<Consent \| null>` | Inicializa (una vez) |
| `getConsent()` | `Consent \| null` | Ver abajo |
| `hasConsent(categoria)` | boolean | `true` si está aceptada (las de solo lectura, siempre) |
| `acceptAll()`, `rejectAll()` | | Decisión completa |
| `accept(['analytics'])` | | Acepta solo las indicadas |
| `savePreferences()` | | Guarda lo marcado en la segunda capa |
| `showBanner()`, `showPreferences(opener?)`, `hidePreferences()` | | Interfaz |
| `reset()` | | Borra la decisión y vuelve a mostrar el banner |
| `setLanguage(lang)`, `getLanguage()` | | Idioma de la interfaz |
| `on(evento, fn)` | función para quitar el oyente | Atajo de `document.addEventListener('dxcc:' + evento, fn)` |
| `registerAdapter(nombre, factoría)` | | Ver 7 |
| `getConfig()` | objeto | Copia de la configuración efectiva |
| `version` | string | Versión del módulo |

```ts
type Consent = {
  id: string;            // UUID de la decisión, estable entre cambios
  revision: number;      // revisión de la política aceptada
  created: string;       // ISO 8601, primera decisión
  updated: string;       // ISO 8601, última decisión
  expires: string;       // ISO 8601, cuándo se volverá a preguntar
  categories: { [categoria: string]: boolean };
  source: string;        // 'builtin' | nombre del adaptador
};
```

Valor de la cookie `dxcc_consent` (JSON codificado como URI):
`{"s":1,"r":<revision>,"id":"<uuid>","t0":<ms primera>,"t":<ms última>,"c":{"necessary":1,"analytics":0,...},"src":"builtin"}`.
La caducidad de la cookie se renueva en cada visita sin superar los 400 días (límite de Chrome); la fecha para volver a
preguntar está en `t`.

## 5. Eventos

Se emiten en `document` como `CustomEvent`:

| Evento | `detail` | Cuándo |
|---|---|---|
| `dxcc:ready` | `{ consent, adapter, language }` | Tras `init()` |
| `dxcc:changed` y `consent:changed` | `{ consent, changed: [categorías retiradas], first: boolean, initial: false }` | En cada decisión del usuario |
| `dxcc:banner` | `{ visible: true }` | Al mostrar el banner propio |
| `dxcc:preferences` | `{ visible: true }` | Al abrir la segunda capa propia |

`consent:changed` es un alias genérico para código que no quiera depender del prefijo.

## 6. Registro de consentimientos (`logEndpoint`)

Cada decisión se envía con `navigator.sendBeacon` (o `fetch` con `keepalive`) como JSON:

```json
{ "consentId": "…", "revision": 3, "created": "…", "updated": "…", "categories": { "analytics": false, … },
  "action": "accept_all | reject_all | custom | embed | first | change", "source": "builtin", "language": "es",
  "url": "https://…", "userAgent": "…", "module": "dx-cookie-consent/0.1.0" }
```

El servicio que lo reciba (fase 2) debe guardar además la fecha del servidor y, si se quiere, la IP truncada; no se
envía ningún dato personal adicional. Retención propuesta: la vigencia del consentimiento más el plazo de prescripción
de las infracciones aplicables, a decidir con el responsable de protección de datos.

## 7. Adaptadores

Un adaptador conecta una CMP con el núcleo. Se registra antes de `init()`:

```js
DXCookieConsent.registerAdapter('micmp', function (core, options) {
  return {
    name: 'micmp',
    init: function () { /* cargar la CMP; devolver una Promise */ },
    showBanner: function () {},
    showPreferences: function () {},
    hidePreferences: function () {},          // opcional
    accept: function (categories, action) {}, // opcional: fijar una decisión en la CMP (botones del núcleo, avisos de vídeo)
    reset: function () {},                    // opcional
    setLanguage: function (lang) {}           // opcional
  };
});
```

El adaptador comunica la decisión de la CMP con `core.setConsent(categorias, { action, source, initial })`
(`initial: true` cuando solo se lee una decisión guardada al cargar la página: no emite eventos ni registro). La CMP
guarda su propia cookie; el núcleo no escribe `dxcc_consent` en ese modo.

Lo que ofrece `core`: `config()`, `language()`, `isRtl()`, `categories()`, `isReadOnly(c)`, `t(clave, vars)`,
`categoryText(c, 'title'|'description')`, `policyUrl()`, `consent()`, `setConsent()`, `clearConsent()`,
`loadScript(url, attrs)`, `loadCss(url, attrs)`.

Si un adaptador no está registrado o su `init()` falla, se usa el banner propio (fallo seguro).

| Adaptador | Opciones | Estado |
|---|---|---|
| `orestbida` (CookieConsent v3) | `version` (por defecto `3.3.0`), `baseUrl` (para alojarlo en WCM), `integrity: {js, css}`, `guiOptions`, `cookieName`, `hideFromBots` | Probado. `manageScriptTags: false` (el bloqueo lo hace el núcleo), `equalWeightButtons`, RTL, autoborrado de cookies |
| `klaro` (Klaro!) | `version` (por defecto `0.7.21`), `baseUrl`, `integrity`, `cookieName`, `klaro: {...}` | Probado. Una «service» de Klaro por categoría (`dxcc-<categoría>`) |
| `cookiebot` | `cbid`, `categoryMap` | Boceto sin probar. Bloqueo manual y Consent Mode de Cookiebot desactivado |
| `cookieyes` | `siteKey`, `categoryMap` | Boceto sin probar. Sin `accept()`: los avisos de vídeo abren su banner |

Las URL de CDN van con versión fija y SRI (`integrity` + `crossorigin`). Para no depender del CDN, se publican los
mismos ficheros como componentes de fichero de WCM y se indica `baseUrl`.

## 8. Estilos

Todas las clases empiezan por `dxcc-`. Variables CSS en `.dxcc-root` y `.dxcc-placeholder`: `--dxcc-bg`, `--dxcc-fg`,
`--dxcc-muted`, `--dxcc-border`, `--dxcc-accent`, `--dxcc-accent-hover`, `--dxcc-accent-fg`, `--dxcc-focus`,
`--dxcc-radius`, `--dxcc-font`, `--dxcc-z`, `--dxcc-shadow`. Si se cambian, mantener el contraste ≥ 4,5:1 (la prueba de
contraste lo comprueba con los valores por defecto). Se oculta al imprimir.

## 9. Compatibilidad

Navegadores actuales (Chrome, Edge, Firefox, Safari de los dos últimos años). ES2017 sin transpilado, sin
dependencias. Se protege contra la doble carga del script (por ejemplo, si WCM lo pinta en cabecera y pie).
