# Variante B: módulo de tema (cualquier tema basado en Portal 8.5)

Para temas que no tienen inyectores WCM (`wcmHeadInjectorID`), el módulo entra como **contribución de tema**:

1. Copiar `contributions/dxcc.json` a `contributions/` del tema en WebDAV y los ficheros de `src/` a `dxcc/`
   (`dav:fs-type1/themes/<tema>/`).
2. Añadir `dxcc_cookie_consent` a `moduleIDs` de los perfiles del tema (`profiles/profile_*.json`).
3. Desplegar con `dxclient deploy-theme` o con un `DXTheme` del DX Delivery Operator (ver `../operator/`).

La configuración puede ser un fichero estático (`dxcc/dxcc-config.html`, el mismo JSON que `../wcm/02-dxcc-config.html`)
o, mejor, el componente WCM `dxcc-config` incluido con una contribución `markup` que apunte a la URL de WCM, para que
negocio la siga editando en WCM. **A verificar en CF239:** que la sub-contribución `markup` admite una URL `wcm:`/
`/wps/wcm/connect/...` y el orden de `head` (CSS, config, JS) en el agregador de recursos del tema (modo depuración
`?themedebug`/`resourceaggregation.autorefresh`).

El ID de módulo y la sintaxis de contribuciones siguen la documentación de HCL DX «Theme modules and contributions»;
es un boceto, no está probado contra un portal.
