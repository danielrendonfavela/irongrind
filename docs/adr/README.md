# Registro de decisiones de arquitectura (ADR)

Cada archivo anota una decisión importante: contexto, decisión, alternativas y consecuencias. Sirve
para no volver a discutir lo ya decidido y para saber qué revisar si el contexto cambia.

Un ADR no se edita después de aceptado. Si la decisión cambia, se escribe uno nuevo que lo
reemplace y se marca el viejo como "Reemplazado por NNNN".

Plantilla: copiar el más reciente y numerar con el siguiente.

| #                                           | Decisión                                           | Estado               |
| ------------------------------------------- | -------------------------------------------------- | -------------------- |
| [0001](0001-firebase.md)                    | Firebase como plataforma de datos, login y hosting | Aceptado             |
| [0002](0002-react-typescript-vite.md)       | React + TypeScript + Vite                          | Aceptado             |
| [0003](0003-clean-architecture-monorepo.md) | Clean architecture en un monorepo                  | Aceptado             |
| [0004](0004-ambientes-y-ramas.md)           | Tres ambientes y promoción por PR                  | Reemplazado por 0011 |
| [0005](0005-servidor-mcp.md)                | Servidor MCP remoto en Cloud Functions             | Reemplazado por 0010 |
| [0006](0006-css-propio-con-tokens.md)       | CSS Modules con tokens, sin Tailwind               | Aceptado             |
| [0007](0007-sin-pruebas-visuales.md)        | Sin pruebas de regresión visual por ahora          | Pospuesto            |
| [0008](0008-modelo-de-datos.md)             | Un documento por sesión, sin catálogo por ahora    | Aceptado             |
| [0009](0009-lista-de-permitidos.md)         | Solo cuentas de una lista pueden usar la base      | Aceptado             |
| [0010](0010-mcp-control-completo-oauth.md)  | Servidor MCP con control completo y OAuth          | Aceptado             |
| [0011](0011-uat-es-la-app-diaria.md)        | uat es la app de diario y prod queda en pausa      | Aceptado             |
| [0012](0012-sesiones-de-crossfit.md)        | CrossFit en su propia colección, con catálogo fijo | Aceptado             |
| [0013](0013-marcas-a-mano.md)               | Marcas a mano en su propia colección               | Aceptado             |
| [0014](0014-graficas-en-el-chat.md)         | Gráficas dentro del chat con MCP Apps              | Aceptado             |
