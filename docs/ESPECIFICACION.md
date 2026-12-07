# DX Cookie Consent, by EUROPESIP: especificación

Versión de la especificación: 0.4 (módulo y servicio de consentimiento 0.4.0). Prefijo de código, cookies, clases y eventos: `dxcc`.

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
| `jurisdiction` | string | `"eu-gdpr"` | Perfil legal: `eu-gdpr`, `uk`, `us-opt-out`, `ksa-pdpl`, `uae`, `brazil-lgpd`, `notice-only`, uno de `profiles`, o `"auto"` (por país). Ver [PERFILES.md](PERFILES.md) |
| `country` | string | `null` | País ISO 3166-1 para `auto`; si no, `<meta name="dxcc-country">`, `<html data-dxcc-country>` o `countryEndpoint` |
| `countryProfiles` | objeto | `{}` | Cambios al mapa país → perfil |
| `fallbackProfile` | string | `"eu-gdpr"` | Perfil con país desconocido |
| `profiles` | objeto | `{}` | Perfiles propios: `model` (`opt-in`, `opt-out`, `notice`), `reject`, `doNotSell`, `gpc`, `saleCategories`, `transferNotice`, `reaskDays`, `proofRetentionDays` |
| `countryEndpoint` | string | `null` | URL que devuelve `{"country":"US"}` (servicio: `GET /consent/country`) |
| `googleConsentMode.regions` | lista | `[]` | `[{"region":["US"],"profile":"us-opt-out"}]`: valores por defecto por región |
| `revision` | number | `1` | Versión de la política; al cambiarla se vuelve a preguntar a todos |
| `maxAgeDays` | number | `730` (o el del perfil) | Días tras la última decisión para volver a preguntar (la AEPD recomienda 24 meses como máximo; avisa en consola si se supera) |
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
| `googleConsentMode.mode` | `"advanced"` o `"basic"` | `"advanced"` | **Avanzado**: las integraciones de Google (`gtm`, `ga4`) se cargan al abrir la página con todas las señales `denied` y envían pings sin cookies hasta la decisión. **Básico**: nada de Google hasta aceptar. Ver 2.2.1 (riesgo legal) |
| `googleConsentMode.waitForUpdate` | number | `500` | `wait_for_update` en ms |
| `googleConsentMode.adsDataRedaction` | boolean | `true` | `ads_data_redaction` |
| `googleConsentMode.urlPassthrough` | boolean | `false` | `url_passthrough` |
| `googleConsentMode.mapping` | objeto | ver 2.2 | Señal de Google → categorías necesarias |
| `integrations` | objeto | `{}` | Ver 2.3 |
| `reloadOnWithdraw` | boolean | `true` | Recargar al retirar una categoría (los scripts ya ejecutados no se pueden descargar) |
| `logEndpoint` | string | `null` | URL a la que se envía cada decisión (ver 6) |
| `consentEndpoint` | string | `null` | URL del servicio de consentimiento en el mismo sitio (p. ej. `"/consent"`): recibe cada decisión, devuelve la cookie emitida por el servidor y guarda la prueba (ver 6.1). Sin él, todo funciona igual con la cookie escrita por el script |
| `consentRefreshDays` | number | `30` | Con `consentEndpoint`: días tras los que se pide al servicio que vuelva a emitir la cookie |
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

#### 2.2.1 Modo avanzado y modo básico

| | Avanzado (por defecto) | Básico |
|---|---|---|
| Antes de decidir | `consent default` con `analytics_storage`, `ad_storage`, `ad_user_data`, `ad_personalization` `denied` (`wait_for_update` 500 ms, sin `region`), y **GTM/GA4 se cargan**: Google recibe pings sin cookies (`gcs=G100`) con la IP y los datos del navegador, que usa para modelar visitas y conversiones agregadas | Ningún script ni petición de Google |
| Aceptar | `consent update` `granted` para las categorías aceptadas: GA4 escribe `_ga` / `_ga_*` | `update` y se carga GTM/GA4 |
| Rechazar | Sigue todo `denied`; GTM sigue funcionando sin cookies | Nada de Google |
| Retirar | Se borran las cookies de la categoría (`_ga*`), se recarga y la página vuelve a `denied` | Se borran y se recarga sin Google |

Solo `gtm` y `ga4` se adelantan (respetan Consent Mode), y `matomo` si se configura sin cookies (2.3.1); Clarity, Meta
Pixel, LinkedIn y los scripts declarativos (`data-category`) esperan siempre al consentimiento. En ningún modo se escriben cookies de Google antes de
aceptar.

> **Nota legal.** En España y la UE, el CEPD (Directrices 2/2023 sobre el alcance técnico del art. 5.3 de la Directiva
> ePrivacy) y la AEPD consideran que los píxeles y las peticiones de seguimiento que transmiten información del
> dispositivo (IP, agente de usuario, identificadores) entran en el ámbito del consentimiento aunque no usen cookies.
> El modo avanzado conlleva por tanto un **riesgo legal**: lo decide el responsable del sitio, que debe informarlo en
> su política de cookies. El modo básico es la opción prudente.

### 2.3 Integraciones

Se cargan una sola vez, cuando sus categorías están aceptadas. `category` sustituye la categoría por defecto y `src`
la URL del script (útil para GTM en servidor, un proxy propio o pruebas).

| Clave | Opciones | Categoría por defecto | Qué hace |
|---|---|---|---|
| `gtm` | `id`, `src` | `analytics` | `gtm.start` y `gtm.js?id=` |
| `ga4` | `id`, `config`, `src` | `analytics` | `gtag('js')`, `gtag('config', id, config)` y `gtag/js?id=` |
| `matomo` | `url`, `siteId`, `src`, `cookieless` | `analytics` | `_paq` y `matomo.js`; con `cookieless`, ver 2.3.1 |
| `clarity` | `id`, `src` | `analytics` | `clarity('consentv2', ...)` y la etiqueta |
| `metaPixel` | `id`, `src` | `marketing` | `fbq('consent','grant')`, `init`, `PageView` |
| `linkedin` | `partnerId`, `src` | `marketing` | Insight Tag |

Ejemplo: `"integrations": { "gtm": { "id": "GTM-XXXXXXX" }, "clarity": { "id": "abcd1234", "category": ["analytics"] } }`

#### 2.3.1 Matomo sin cookies (`"cookieless": true`, desde 0.5.0)

El equivalente en Matomo del modo avanzado de Google, con la [API de consentimiento de Matomo](https://developer.matomo.org/guides/tracking-consent).
Por defecto está desactivado y Matomo solo se carga con consentimiento.

| | `"cookieless": true` |
|---|---|
| Antes de decidir | Matomo se carga al inicio con `requireCookieConsent` antes de `trackPageView`: envía las visitas **sin cookies** |
| Aceptar `analytics` | `setCookieConsentGiven` (en cada página mientras dure el consentimiento: Matomo no lo recuerda) y escribe `_pk_*` |
| Rechazar | `forgetCookieConsentGiven`: sigue midiendo sin cookies |
| Retirar | `forgetCookieConsentGiven`, se borran las cookies declaradas de la categoría y se recarga sin cookies de Matomo |

`DXCookieConsent.isCookieless('matomo')` (y `'gtm'`, `'ga4'`) dice si una integración funciona sin cookies antes de la
decisión; DX Analytics lo usa para enviar sus eventos a Matomo en ese estado. Declara `_pk_id.*`, `_pk_ses.*` en la
categoría `analytics` para que aparezcan en la política y se borren al retirar. La nota legal de 2.2.1 aplica igual.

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
`{"s":1,"r":<revision>,"id":"<uuid>","t0":<ms primera>,"t":<ms última>,"c":{"necessary":1,"analytics":0,...},"src":"builtin","k":<ms>}`
(`k`, opcional: cuándo emitió la cookie el servicio de consentimiento).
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
| `dxcc:stored` | `{ ok, action }` | Con `consentEndpoint`, cuando responde el servicio (`ok: false` si no está disponible) |

`consent:changed` es un alias genérico para código que no quiera depender del prefijo.

## 6. Registro de consentimientos (`logEndpoint`)

Cada decisión se envía con `navigator.sendBeacon` (o `fetch` con `keepalive`) como JSON:

```json
{ "consentId": "…", "revision": 3, "created": "…", "updated": "…", "categories": { "analytics": false, … },
  "action": "accept_all | reject_all | custom | embed | first | change", "source": "builtin", "language": "es",
  "url": "https://…", "userAgent": "…", "module": "dx-cookie-consent/0.1.0" }
```

`logEndpoint` es un envío simple para un registro propio; el servicio de consentimiento del apartado 6.1 lo sustituye y
además emite la cookie desde el servidor.

### 6.1 Servicio de consentimiento (`consentEndpoint`)

Servicio HTTP pequeño ([`service/consent_service.py`](../service/consent_service.py), Python 3.12 con la librería
estándar y `pg8000`), publicado en el **mismo sitio** que el portal (p. ej. `POST https://www.ejemplo.com/consent`).
Resuelve dos cosas:

1. **Safari (ITP)** limita a 7 días las cookies escritas desde JavaScript. El servicio devuelve la misma cookie
   `dxcc_consent` con `Set-Cookie` (primera parte, `Secure`, `SameSite=Lax`, **sin** `HttpOnly` para que el script la
   lea, `Max-Age` = lo que quede hasta los 24 meses, como mucho 400 días). Con `consentEndpoint` el script ya no reescribe
   la cookie en cada visita (lo que la rebajaría a 7 días en Safari): pide al servicio que la vuelva a emitir cada
   `consentRefreshDays` (acción `refresh`, que no se registra).
2. **Prueba del consentimiento** (RGPD art. 7.1): guarda cada decisión en PostgreSQL.

Petición (la envía el módulo con `fetch`, `credentials: 'same-origin'`):

```json
{ "consentId": "uuid", "revision": 2, "created": 1796625881138, "updated": 1796625881138,
  "categories": { "necessary": true, "analytics": false }, "action": "accept_all | reject_all | custom | embed | refresh",
  "source": "builtin", "language": "es", "module": "dx-cookie-consent/0.2.0" }
```

Respuesta `200` con `Set-Cookie` y `{"ok": true, "consentId": "…", "stored": true, "cookieMaxAge": 34560000,
"reaskAfter": "…"}`. Errores: `400` (datos no válidos), `403` (`Origin` no permitido o `Sec-Fetch-Site: cross-site`),
`411`/`413` (cuerpo vacío o de más de 4 KB), `415` (no es `application/json`), `429` (límite por cliente).

Lo que se guarda (tabla `consent_record`): identificador anónimo, revisión, categorías, acción, fecha del servidor y del
navegador, **IP truncada** (/24 en IPv4, /48 en IPv6), **familia del navegador** (Chrome, Safari, Firefox, Edge, Opera,
Samsung Internet, Bot, Other), idioma, origen (`builtin` o adaptador) y versión del módulo. Nada más: ni URL, ni
agente de usuario completo, ni IP completa (la IP completa solo se usa en memoria para el límite de peticiones). Se
borra lo que supere `RETENTION_DAYS` (1096 días, 3 años) una vez al día.

Variables de entorno: `LISTEN_PORT` (8080), `CONSENT_PATH` (`/consent`), `ALLOWED_ORIGINS` (lista separada por comas),
`COOKIE_NAME`, `COOKIE_PATH`, `COOKIE_DOMAIN`, `COOKIE_SECURE`, `MAX_AGE_DAYS` (730, igual que `maxAgeDays`),
`COOKIE_CAP_DAYS` (400), `MIN_REVISION`, `RETENTION_DAYS`, `PURGE_INTERVAL_SECONDS`, `RATE_LIMIT_PER_MINUTE` (20),
`RATE_LIMIT_BURST` (10), `CLIENT_IP_HEADER` (`X-Forwarded-For`, se toma la última dirección), `MAX_BODY_BYTES` (4096),
`STORE` (`postgres` o `memory`), `DATABASE_URL` o `PGHOST`/`PGPORT`/`PGUSER`/`PGPASSWORD`/`PGDATABASE`/`PGSSLMODE`.
`GET /healthz` y `GET /readyz` (comprueba la base de datos) para las sondas. Manifiestos en
[`deploy/k8s/`](../deploy/k8s/README.md).

Si el servicio no responde, el módulo sigue funcionando con la cookie escrita por el script (evento `dxcc:stored` con
`ok: false`).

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
