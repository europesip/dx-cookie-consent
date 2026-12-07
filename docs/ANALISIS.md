# DX Cookie Consent, by EUROPESIP: análisis

Versión 0.2 (7 de diciembre de 2026). Autor: equipo de producto EUROPESIP. Estado: 0.2.0 en producción en www.europesip.com.

> Este análisis resume la normativa para diseñar el producto; no es asesoramiento jurídico. Cada portal debe revisar
> con su responsable de protección de datos la política de cookies, la lista real de cookies y los textos.

## 1. Objetivo

Un módulo de consentimiento de cookies **de código abierto (AGPL-3.0 desde la 0.4.1; MIT hasta la 0.4.0)** que cualquier portal HCL DX (DX Compose o DX Core)
pueda añadir en minutos, que cumpla de serie lo que exige la normativa española y europea, que el negocio pueda editar
en WCM (textos, categorías, cookies) y que, si un cliente ya usa o necesita una CMP comercial, se pueda cambiar por ella
sin tocar el resto del portal.

## 2. Punto de partida: el aviso de cookies de www.europesip.com

Se ha revisado el HTML publicado de `https://www.europesip.com/es/europesip/home` y `/es/europesip/politica-de-cookies`
(7-dic-2026) y la copia del componente WCM `Banner-Cookies` (librería `EuropeSip_DS`, inyectado en el pie de todas las
páginas por el tema con `wcmFootInjectorID`), además de las notas de SEO y seguridad de la migración a DX Compose.

**Lo que ya hace bien y se conserva en el módulo:**

- Banner propio sin dependencias, con «Rechazar», «Configurar» y «Aceptar» y enlace a la política de cookies.
- Google Tag Manager se carga **solo** tras aceptar las analíticas.
- Botón flotante «Configurar cookies» siempre visible para cambiar la elección.
- Cookie propia de primera parte con `SameSite=Lax` y `path=/`.
- Inyección por WCM en todas las páginas: el patrón de empaquetado que se recomienda abajo.

**Lo que se mejora:**

| # | Hallazgo en el sitio actual | Por qué importa | En el módulo |
|---|---|---|---|
| 1 | «Rechazar» es un botón gris secundario y «Aceptar» el azul principal | La AEPD pide que aceptar y rechazar estén en la primera capa con la misma visibilidad | Mismo componente, tamaño y color (probado) |
| 2 | Capa negra al 35 % sobre la página y `aria-modal="true"` en la primera capa, sin atrapar el foco | Parece un muro de cookies y confunde a los lectores de pantalla | Primera capa no modal y sin capa; la segunda sí es modal y atrapa el foco |
| 3 | El registro guarda solo `{necessary, analytics}`, sin fecha, versión ni identificador | No permite demostrar el consentimiento (RGPD art. 7.1) ni volver a preguntar al cambiar la política | Identificador, revisión, fechas y elección por categoría; envío opcional a un registro |
| 4 | La cookie dura 180 días en el código y la política dice 365 | Información incoherente al usuario | Duración y tabla de la política salen de la misma configuración |
| 5 | Consent Mode solo se declara tras aceptar (`default` con `analytics_storage: granted`) | No hay estado `denied` previo ni `update` al retirar | `default` denegado en el `<head>`, `update` en cada decisión |
| 6 | Al retirar el consentimiento GTM sigue cargado y las cookies `_ga` se quedan | La retirada debe ser efectiva y tan fácil como dar el consentimiento | Borra las cookies de la categoría y recarga |
| 7 | Solo categoría analítica | Marketing (vídeos, redes, píxeles) y preferencias no tienen dónde ir | Cuatro categorías configurables y tabla por categoría |
| 8 | Textos en español en el HTML de EN y AR; la traducción se hace en el navegador con un diccionario (auditoría SEO 7-dic, P2-1) | SEO y accesibilidad (el lector de pantalla oye español) | Idioma de `[Plugin:Locale]`; ES, EN y AR incluidos, RTL en árabe |
| 9 | La política cita `_gat` (Universal Analytics, retirado), Jetpack y AddThis (descatalogado) y un enlace roto de Internet Explorer | Lista de cookies desactualizada | La tabla de la política se genera con la lista viva del banner |
| 10 | Cookie de consentimiento sin `Secure` | Buenas prácticas | `Secure` automático en HTTPS |

## 3. Requisitos legales y su cumplimiento

Fuentes principales:

- **LSSI**, Ley 34/2002, art. 22.2 (consentimiento informado para almacenar o leer información en el equipo del usuario;
  excepción para lo estrictamente necesario). Texto consolidado: https://www.boe.es/buscar/act.php?id=BOE-A-2002-13758
- **Directiva 2002/58/CE (ePrivacy)**, art. 5.3, de la que procede el art. 22.2 LSSI.
- **RGPD**, Reglamento (UE) 2016/679: art. 4.11 (definición de consentimiento), art. 7 (demostrarlo, retirarlo tan
  fácilmente como se dio), considerandos 32, 42 y 43.
- **AEPD, «Guía sobre el uso de las cookies»**, revisión de julio de 2023, adaptada a las Directrices 03/2022 y 05/2020
  del CEPD; periodo de adaptación hasta el 11 de enero de 2024. https://www.aepd.es/guias/guia-cookies.pdf
- **CEPD (EDPB)**: Directrices 05/2020 sobre el consentimiento; informe del *Cookie Banner Taskforce* (enero de 2023);
  Directrices 2/2023 sobre el alcance técnico del art. 5.3 ePrivacy (píxeles, URL de seguimiento, identificadores).
- **Google**: Política de consentimiento de usuarios de la UE y Consent Mode v2 (obligatorio en el EEE para funciones de
  publicidad desde marzo de 2024); CMP certificada por Google para editores de AdSense, Ad Manager y AdMob.
- **Accesibilidad**: WCAG 2.1/2.2 nivel AA (EN 301 549); RD 1112/2018 (sector público) y Ley 11/2023 que traspone la
  Directiva (UE) 2019/882, *European Accessibility Act*, aplicable desde el 28 de junio de 2025 a ciertos servicios privados.

| Requisito | Fuente | Cómo lo cumple el módulo | Prueba |
|---|---|---|---|
| Ninguna cookie no exenta antes del consentimiento | LSSI 22.2; Guía AEPD | Scripts `type="text/plain"`, iframes sin `src`, integraciones solo tras aceptar | «before consent» (0 cookies, 0 peticiones) |
| Exentas: técnicas, sesión, equilibrio de carga, la propia cookie de consentimiento | Guía AEPD; Dictamen 4/2012 GT29 | Categoría `necessary` de solo lectura, «Siempre activas» | |
| Aceptar y rechazar en la primera capa con la misma visibilidad | Guía AEPD; *Cookie Banner Taskforce* | Mismo componente y estilo | «equally prominent» |
| Sin casillas premarcadas; seguir navegando o hacer scroll no es consentir | RGPD cons. 32; Guía AEPD | Todo desactivado hasta una acción explícita | |
| Configurar por finalidades (granular) | RGPD cons. 43; Guía AEPD | Interruptor por categoría | «second layer» |
| Segunda capa con información de cada cookie: titular (propia o tercero), finalidad, duración | Guía AEPD (información por capas) | Tabla por categoría desde la configuración | «policy table» |
| Identificar al editor y enlazar la política de cookies | LSSI 22.2; Guía AEPD | Enlace en ambas capas | |
| Retirar el consentimiento en cualquier momento, tan fácil como darlo | RGPD 7.3; Guía AEPD | Botón flotante y enlace del pie; borrado de cookies y recarga | «withdrawal» |
| Poder demostrar el consentimiento | RGPD 7.1 | Identificador, revisión, fechas y elección; `logEndpoint` opcional | «logEndpoint» |
| Renovar el consentimiento como máximo cada 24 meses; volver a pedirlo si cambian las finalidades | Guía AEPD | `maxAgeDays` (730 por defecto), `revision`, categorías nuevas | «older than maxAgeDays» |
| Sin muro de cookies (salvo alternativa real, desaconsejado) | Guía AEPD; Directrices CEPD 05/2020 | Primera capa no bloqueante | `aria-modal=false`, sin capa |
| Comprensible en el idioma del usuario | RGPD art. 12 | ES, EN, AR (RTL) y ampliable | «Arabic» |
| Accesible | WCAG 2.2 AA; EAA | Teclado, foco atrapado, `Escape`, ARIA, contraste ≥ 4,5:1, objetivos de 44 px | «contrast», «keyboard» |
| Consent Mode v2 con señales `ad_user_data` y `ad_personalization` | Política UE de Google | `default` denegado y `update` | «Consent Mode» |

Decisiones con matiz que se dejan configurables:

- **Analítica sin cookies.** La AEPD no la considera exenta en general. Matomo sin cookies o la analítica de servidor
  podrían ir sin consentimiento solo tras un análisis caso a caso; por defecto el módulo exige consentimiento.
- **Consent Mode «avanzado»** (cargar las etiquetas de Google antes del consentimiento y enviar pings sin cookies) choca
  con las Directrices 2/2023 del CEPD (el art. 5.3 cubre también identificadores y píxeles). Desde la 0.3.0 es el modo
  **por defecto** por decisión de producto (mejor medición modelada de Google), configurable con
  `googleConsentMode.mode: "basic"` (nada de Google hasta el consentimiento), que es la opción prudente. Lo decide el
  responsable de cada sitio y debe informarlo en la política de cookies.
- **Cookies de preferencias** elegidas por el usuario (por ejemplo, el idioma) pueden estar exentas según la Guía. Se
  dejan en su categoría para que cada portal decida.
- **Duración de 24 meses frente a los navegadores.** Chrome limita las cookies a 400 días y Safari (ITP) a 7 días las
  escritas desde JavaScript. El módulo guarda la fecha de la decisión en el valor y renueva la caducidad en cada visita,
  así que en Chrome se alcanzan los 24 meses; en Safari el usuario que vuelva tras más de 7 días verá el banner otra vez.
  **Resuelto en 0.2.0** con el servicio de consentimiento (`consentEndpoint`): la cookie la emite el servidor del mismo
  sitio con `Set-Cookie`, que Safari no recorta, y el script deja de reescribirla.

## 4. CMP de terceros: comparativa

| CMP | Licencia o modelo | Autoalojable | Tamaño (gzip) | CMP certificada Google / IAB TCF 2.2 | Bloqueo de scripts | Mantenimiento | Uso en DX Cookie Consent |
|---|---|---|---|---|---|---|---|
| **Banner propio (dxcc)** | AGPL-3.0 (MIT hasta 0.4.0) | Sí, en WCM | 13,5 KB + 2,4 KB CSS | No | Sí (`data-category`) | EUROPESIP | Por defecto |
| **CookieConsent v3** (Orest Bida) | MIT | Sí (npm o CDN) | 10,6 KB + 5,4 KB CSS | No | Sí (desactivado: lo hace el núcleo) | Activo (3.3.0, nov-2026) | **Adaptador probado** |
| **Klaro!** (klaro-org) | BSD-3-Clause; también servicio gestionado | Sí | 64 KB + 2,8 KB CSS | No | Sí (`data-name`) | Última versión en npm de marzo de 2024 | **Adaptador probado** |
| Osano cookieconsent | MIT | Sí | ~7 KB | No | No (solo aviso) | Sin versiones desde 2019 | Descartado |
| Cookiebot (Usercentrics) | Suscripción por dominio; plan básico para sitios muy pequeños (a confirmar) | No | — | Sí / Sí | Sí, automático | Activo | Adaptador en boceto |
| Usercentrics | Suscripción | No | — | Sí / Sí | Sí | Activo | Hoja de ruta |
| CookieYes | Suscripción con plan básico limitado (1 dominio, pocas visitas; a confirmar) | No | — | Sí / Sí | Sí | Activo | Adaptador en boceto |
| Didomi | Suscripción empresarial | No | — | Sí / Sí | Sí | Activo | Hoja de ruta |
| OneTrust | Suscripción empresarial | No | — | Sí / Sí | Sí | Activo | Hoja de ruta |

Conclusiones:

- Para la mayoría de portales DX institucionales y corporativos, el **banner propio** basta: cumple la Guía de la AEPD,
  pesa poco, se edita en WCM y no depende de terceros.
- **CookieConsent v3** es la alternativa abierta recomendada (MIT, activa, pequeña, botones de igual peso, RTL). Se
  pina la versión `3.3.0` en jsDelivr con SRI (la 3.3.1 tiene menos de dos semanas) y se puede alojar en WCM.
- **Klaro!** funciona, pero pesa más y lleva casi tres años sin versiones en npm: solo si el cliente ya lo usa.
- Una **CMP certificada por Google (TCF 2.2)** solo es imprescindible si el portal monetiza con AdSense, Ad Manager o
  AdMob en el EEE, o si el cliente exige un escáner de cookies y un registro gestionado. Para esos casos: Cookiebot o
  CookieYes (planes básicos para sitios pequeños), Didomi u OneTrust (empresas que ya los tengan).
- Las condiciones y precios de las CMP comerciales cambian a menudo; hay que confirmarlos antes de recomendarlas a un cliente.

## 5. Arquitectura

```
<head>  dxcc-config (JSON)  ->  dx-cookie-consent.js  ->  [adaptador opcional]
          |                        |
          |                        +-- boot (síncrono): configuración, Consent Mode default=denied,
          |                        |   lee dxcc_consent y, si es válida, aplica la decisión antes de GTM
          |                        +-- init (DOMContentLoaded): adaptador = banner propio | CMP de terceros
          |                        +-- apply(decisión): cookie, Consent Mode update, borrado al retirar,
          |                            dataLayer, integraciones, bloqueo declarativo, eventos, registro
<body>  <script type="text/plain" data-category>, iframes data-src, .dxcc-embed, [data-dxcc-open],
        [data-dxcc-cookie-table]  <-- MutationObserver: también lo que pinten después portlets y Script Applications
```

Principios:

- **Un núcleo, varios adaptadores.** El adaptador solo pinta la interfaz y guarda la decisión (el propio o la CMP). El
  núcleo hace siempre lo demás: Consent Mode, integraciones, bloqueo, eventos y API. Cambiar de CMP es cambiar
  `adapter.name` en la configuración.
- **Fallo seguro.** Si la CMP no carga (CDN caído, bloqueador), se usa el banner propio; nada se activa sin decisión.
- **Sin HTML desde la configuración.** Todos los textos se insertan como texto (`textContent`): un error en WCM no
  abre una vía de XSS.
- **Aislamiento del tema.** Clases con prefijo `dxcc-`, variables CSS para colores y tipografía, sin estilos globales.
- **Compatible con DX.** Se protege contra la doble carga (cabecera y pie), procesa contenido que llega después (Script
  Applications, portlets) y no necesita nada del servidor.

## 6. Empaquetado en HCL DX

| Opción | Cómo entra | DX Compose | DX Core | Lo edita negocio | Despliegue | Valoración |
|---|---|---|---|---|---|---|
| **A. Librería WCM** «DX Cookie Consent» con componentes HTML (`dxcc-head`, `dxcc-config`, enlace del pie, tabla de la política, vídeo) y componentes de fichero (JS y CSS) | Inyector de cabecera del tema (`wcmHeadInjectorID`, temas BluePrint y Woodburn) o un componente en la plantilla de presentación común | Sí | Sí | **Sí** (WCM, flujo, versiones, MLS) | `DXWCMLibraryImport` del DX Delivery Operator, `dxclient` o Transfer Studio | **Recomendada** |
| **B. Módulo de tema** (contribución `head` + perfil) | Cualquier tema basado en Portal 8.5 | Sí (WebDAV) | Sí | Solo si la config sigue en WCM | `DXTheme` del operador o `dxclient deploy-theme` | Complemento para temas sin inyectores |
| C. Script Application | Solo en las páginas donde se coloca | Sí | Sí | Parcial | `DXScriptApplication` o `dxclient` | Para la página de política (centro de preferencias), **no** para el banner global |
| D. WAR o módulo del tema en Java | Despliegue en el servidor | Difícil (imagen propia del Web Engine) | Sí | No | Imagen o EAR | Descartada |
| E. Etiqueta en GTM | El propio GTM carga el banner | Sí | Sí | No (en GTM) | Fuera de DX | Descartada: GTM no debe cargarse antes del consentimiento |

**Recomendación:** la **opción A** como unidad de producto (una librería WCM versionada, independiente del tema), con
la inyección en la cabecera que permita el tema del portal: el parámetro de página `wcmHeadInjectorID` en temas
BluePrint/Woodburn (el mismo mecanismo que hoy usa www.europesip.com con `wcmFootInjectorID`) y, para el resto, la
**opción B** como envoltorio mínimo. La **opción C** se ofrece para la página de política de cookies. Detalles y bocetos
en [../dx/README.md](../dx/README.md).

Configuración para negocio:

- Fase 1: un componente HTML `dxcc-config` con JSON (texto por idioma, categorías, cookies, CMP, ID de GTM/GA4), con
  flujo de aprobación y versiones de WCM. `[Plugin:Locale]` da el idioma.
- Fase 2: plantilla de autoría «DXCC Configuration» (elementos de texto por idioma, lista de cookies como contenido
  hijo o elemento JSON validado, selector de CMP) cuya plantilla de presentación genera el mismo JSON. El editor no ve JSON.

Relación con los productos abiertos de EUROPESIP:

- **DX Delivery Operator**: distribuye la librería (`DXWCMLibraryImport`), fija el inyector (`DXXMLAccess`), añade el
  módulo de tema (`DXTheme`) y la Script Application (`DXScriptApplication`). Una muestra `17-cookie-consent` en el operador.
- **DX Installer Wizard**: casilla «Añadir consentimiento de cookies» en los portales nuevos (portal básico y demo).
- **DX Transfer Studio**: mover la librería y su configuración entre entornos (pruebas, preproducción, producción) sin
  sindicación, como el resto de librerías.
- **ÓRBITA**: incluirlo por defecto en el tema Simple y en el modo sitio; ÓRBITA ya está en el HCL Marketplace y puede
  enlazarlo como complemento.
- **HCL Marketplace**: publicarlo como elemento propio («DX Cookie Consent, by EUROPESIP», AGPL-3.0), con la librería WCM
  exportada, el paquete del tema y la guía. Es un activo útil para cualquier cliente DX europeo y refuerza la
  presencia de EUROPESIP en el catálogo.

## 7. Fases

| Fase | Contenido | Resultado |
|---|---|---|
| 0. Prueba de concepto (hecha) | Núcleo, banner, Consent Mode, bloqueo, vídeo, ES/EN/AR, 2 adaptadores probados, 2 en boceto, demo, 15 pruebas | Este repositorio |
| 1. Producto mínimo | Minificado y SRI; exportación de la librería WCM; prueba en un portal de ensayo (BASIC_PG, nunca en producción); muestra del operador; guía de administración; sustituir el banner de www.europesip.com con la misma lista de cookies y revisión de la política | Versión 1.0.0 en GitLab `opensource/` |
| 2. Negocio y registro | **Hecho en 0.2.0:** servicio de consentimiento (cookie emitida por el servidor para Safari, prueba del consentimiento en PostgreSQL con IP truncada y retención de 3 años) y sustitución del aviso de www.europesip.com. Pendiente: plantilla de autoría, exportación del registro, Matomo sin cookies | 0.2 / 1.x |
| 3. Ecosistema | Adaptadores Cookiebot y CookieYes probados con cuentas de prueba; Usercentrics, Didomi y OneTrust; escáner de cookies que compare la lista configurada con las cookies reales (Playwright en CI) | 2.0 |
| 4. Distribución | Casilla en DX Installer Wizard, integración en ÓRBITA, ficha en HCL Marketplace | Publicación |

## 8. Riesgos

| Riesgo | Impacto | Mitigación |
|---|---|---|
| La lista de cookies del portal no coincide con las reales | Incumplimiento aunque el banner sea correcto | Escáner en CI (fase 3); tabla de la política generada desde la misma lista |
| Interpretación legal (analítica sin cookies, Consent Mode avanzado, preferencias) | Sanción o queja | Valores por defecto prudentes; revisión jurídica por portal; documentarlo en la guía |
| Safari limita a 7 días las cookies escritas desde JavaScript | Se pregunta más a menudo en Safari | Cookie emitida por el servicio de consentimiento (0.2.0) |
| Actualizar la librería WCM sobrescribe los textos de negocio | Pérdida de configuración | Separar `dxcc-config` del código (librería de código y librería de configuración, o `overwrite: false` y componentes de código distintos) |
| El tema del portal no tiene inyectores | Más trabajo de integración | Módulo de tema (opción B) |
| Dependencia de CDN en adaptadores de terceros | Disponibilidad, privacidad (IP al CDN) | Versión fija con SRI; alojar la CMP en WCM; si falla, banner propio |
| CMP comerciales cambian su API o sus condiciones | Adaptador roto | Adaptadores pequeños con pruebas; marcar los no probados como experimentales |
| Klaro! sin versiones desde 2024 | Abandono | Recomendar CookieConsent v3 como alternativa abierta |
| Accesibilidad con temas muy personalizados | Contraste o foco rotos | Variables CSS con valores AA; prueba de contraste en CI |
| Requisitos de Google para publicidad (CMP certificada, TCF) | Sin anuncios personalizados en el EEE | Usar un adaptador de CMP certificada cuando el portal monetice |
| Nombre y marca | Confusión con un producto de HCL | «by EUROPESIP» en el nombre; aviso de marcas en el README |
