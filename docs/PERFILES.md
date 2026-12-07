# Perfiles por jurisdicción (0.4.0)

*[English](PROFILES.md)*

> **No es asesoramiento jurídico.** Los perfiles son puntos de partida técnicos construidos con los textos públicos que
> se citan. Cada responsable debe revisar con su asesoría el perfil, los textos, la lista de cookies y los plazos. Las
> leyes y las guías cambian: comprueba las fuentes antes de publicar.

Un **perfil** es el modelo legal de una región: si las cookies no esenciales necesitan consentimiento previo (opt-in),
están activas hasta que el visitante se opone (opt-out) o basta con informar (aviso); el estado por defecto de cada
categoría; los elementos obligatorios de la interfaz; cada cuánto se vuelve a preguntar; la conservación recomendada de
la prueba; y los valores por defecto de Google Consent Mode. **El idioma es independiente de la jurisdicción**: una
página en árabe no implica Arabia Saudí, y cualquier perfil funciona en cualquier idioma.

| Perfil | Región | Modelo | Antes de decidir | Primera capa | GPC | Volver a preguntar | Prueba (recomendado) | Fuentes principales |
|---|---|---|---|---|---|---|---|---|
| `eu-gdpr` (por defecto) | UE / EEE, Suiza | opt-in | nada no esencial; Consent Mode denegado | Rechazar = Aceptar, Configurar | no hace falta | 24 meses | 3 años | RGPD (UE 2016/679) arts. 4.11 y 7; Directiva ePrivacy 2002/58/CE art. 5.3; Directrices CEPD 05/2020 y 2/2023; Guía de cookies de la AEPD (2023); LSSI art. 22.2 |
| `uk` | Reino Unido | opt-in | nada no esencial | Rechazar = Aceptar, Configurar | no hace falta | 24 meses | 3 años | UK GDPR y Data Protection Act 2018; PECR 2003 reg. 6; guía del ICO; Data (Use and Access) Act 2025 (excepciones nuevas limitadas, comprobar entrada en vigor) |
| `us-opt-out` | Estados Unidos (California y otras leyes estatales) | opt-out | analítica y marketing activos; Consent Mode concedido (denegado con GPC) | «Do Not Sell or Share My Personal Information», Aceptar, Configurar; botón flotante «Your Privacy Choices» | se respeta: categorías de venta/intercambio desactivadas, Consent Mode denegado | 12 meses | 2 años | CCPA reformada por la CPRA (Cal. Civ. Code §1798.120 y §1798.135); Reglamento CCPA 11 CCR §7013, §7025 (señales de exclusión, GPC) y §7026; leyes de Colorado, Connecticut, Texas, Oregón y otros estados |
| `ksa-pdpl` | Arabia Saudí | opt-in | nada no esencial | Rechazar = Aceptar, Configurar + aviso de transferencias internacionales | no hace falta | 24 meses | 3 años | Ley de Protección de Datos Personales (Real Decreto M/19 de 1443H, modificado por M/148 de 1444H), su Reglamento de aplicación y el Reglamento de transferencias fuera del Reino (SDAIA) |
| `uae` | Emiratos Árabes Unidos (federal; DIFC y ADGM, similares al RGPD) | opt-in | nada no esencial | Rechazar = Aceptar, Configurar + aviso de transferencias internacionales | no hace falta | 24 meses | 3 años | Decreto-ley federal 45/2021 (PDPL); Ley de Protección de Datos del DIFC n.º 5 de 2020; Reglamento de Protección de Datos de ADGM 2021 |
| `brazil-lgpd` | Brasil | opt-in | nada no esencial | Rechazar = Aceptar, Configurar (textos en portugués incluidos) | no hace falta | 24 meses | 3 años | LGPD, Ley 13.709/2018; guía de cookies de la ANPD (2022) |
| `notice-only` | sitios o regiones donde basta informar | aviso | todo activo | Aceptar, Configurar | no se usa | 12 meses | 1 año | decisión del responsable |
| `custom` | cualquiera | cualquiera | según `profiles.custom` | según el modelo | opcional | `reaskDays` | `proofRetentionDays` | decisión del responsable |

En los perfiles opt-out no se guarda nada hasta que el visitante actúa: el estado por defecto se aplica en memoria
(`getConsent().implicit === true`). «Do Not Sell or Share» desactiva las categorías de `saleCategories` (analítica y
marketing por defecto), borra sus cookies y recarga. Un enlace `<a href="#dxcc-do-not-sell">` en el pie, o cualquier
elemento con `data-dxcc-do-not-sell`, hace lo mismo.

Configuración, selección automática por país (cabeceras de Cloudflare, CloudFront, Akamai, Traefik) y Consent Mode por
región: ver [PROFILES.md](PROFILES.md#configuration) (los ejemplos son los mismos). El módulo nunca consulta direcciones
IP; con país desconocido usa `fallbackProfile` (`eu-gdpr`, el más estricto). No se incluye ninguna base de datos GeoIP.
