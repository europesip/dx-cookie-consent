# Empaquetado para HCL DX

Las plantillas de esta carpeta son la forma genérica de llevar el módulo a un portal. El primer despliegue real
(www.europesip.com, DX Compose CF239, 7-dic-2026) está en [../examples/www.europesip.com/](../examples/www.europesip.com/README.md)
y comprobó en CF239:

- Los componentes de fichero de WCM sirven el JS y el CSS a usuarios anónimos en
  `/wps/wcm/connect/<id del recurso>/<nombre>?MOD=AJPERES`. Al subirlos por la API REST, el tipo MIME sale del
  `Content-Type` de la petición (`text/js` y `text/css`; ver el ejemplo).
- El JSON de configuración dentro de un componente HTML de WCM se pinta intacto (sin etiquetas `[Component]` dentro).
- Cargarlo al final del `<body>` (inyector de pie) es válido si ningún otro sitio carga etiquetas de Google: el módulo
  pone el Consent Mode `default` antes de cargar GTM. Con otras etiquetas en la cabecera, debe ir en el `<head>`.

El resto de puntos «a verificar» (formato `url` de `[Component]`, herencia de `wcmHeadInjectorID`) siguen pendientes.

## Recomendación

1. **Librería WCM «DX Cookie Consent»** (independiente del tema), con:

   | Elemento WCM | Tipo | Contenido | Quién lo cambia |
   |---|---|---|---|
   | `dxcc-js` | Componente de fichero | `src/dx-cookie-consent.js` (minificado en la 1.0) | Versión del producto |
   | `dxcc-css` | Componente de fichero | `src/dx-cookie-consent.css` | Versión del producto |
   | `dxcc-adapter-*` | Componente de fichero | `src/adapters/*.js` (opcional) | Versión del producto |
   | `dxcc-head` | Componente HTML | [wcm/01-dxcc-head.html](wcm/01-dxcc-head.html): configuración + CSS + JS | Versión del producto |
   | `dxcc-config` | Componente HTML (fase 2: contenido con plantilla de autoría) | [wcm/02-dxcc-config.html](wcm/02-dxcc-config.html) | **Negocio**, con flujo de aprobación |
   | `dxcc-footer-link` | Componente HTML | [wcm/03-footer-link.html](wcm/03-footer-link.html) | Negocio |
   | `dxcc-policy-table` | Componente HTML | [wcm/04-policy-cookie-table.html](wcm/04-policy-cookie-table.html) | Versión del producto |
   | `dxcc-youtube` | Componente HTML o plantilla de presentación | [wcm/05-youtube-embed.html](wcm/05-youtube-embed.html) | Editores |

   Para que una actualización no pise los textos de negocio, la 1.0 separará dos librerías: «DX Cookie Consent» (código,
   se sobrescribe en cada versión) y «DX Cookie Consent Config» (configuración, se importa una vez).

2. **Ponerlo en la cabecera de todas las páginas:**
   - Temas BluePrint y Woodburn Studio: parámetro de página `wcmHeadInjectorID` con el ID de `dxcc-head` (como hoy
     hace www.europesip.com con `wcmFootInjectorID` para el pie). Se puede fijar con XMLAccess:
     [operator/01-wcm-library-import.yaml](operator/01-wcm-library-import.yaml). A verificar: si las páginas hijas lo heredan.
   - Cualquier otro tema basado en Portal 8.5: módulo de tema, ver [theme/README.md](theme/README.md).
   - Si el banner antiguo existe (como en www.europesip.com), quitarlo del pie en el mismo cambio para no tener dos.

3. **Página de política de cookies:** colocar `dxcc-policy-table` donde va la lista de cookies, y el enlace
   «Configurar cookies» en el pie de todas las páginas.

4. **Opcional, Script Application** «centro de preferencias» para colocarla con el editor de páginas:
   [script-app/](script-app/). No sirve para el banner global porque una Script Application solo se pinta donde se coloca.

## Distribución

- **DX Delivery Operator:** `DXWCMLibraryImport` (librería), `DXXMLAccess` (inyector), `DXTheme` (módulo de tema),
  `DXScriptApplication` (centro de preferencias). La CI del repositorio publicaría la exportación de la librería como
  artefacto ORAS (`<registro>/dx-cookie-consent/wcm:<versión>`) y el paquete del tema como `.tar.gz` con SHA-256.
- **dxclient** (sin operador): `manage-wcm-libraries` / importación de librería, `deploy-theme`,
  `deploy-scriptapplication`.
- **DX Transfer Studio:** mover la librería de configuración entre entornos.
- **DX Installer Wizard:** opción para añadirlo al crear un portal.
- **HCL Marketplace:** el mismo paquete (exportación WCM + tema + guía).

Las rutas `/wps/wcm/connect/...` de los componentes de fichero y el atributo `format="url"` del tag `[Component]` están
«a verificar» en CF239; si no sirven, el plan B es subir JS y CSS al DAM o a WebDAV del tema y referenciar esa URL.
