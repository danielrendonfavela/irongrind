# 0005. Servidor MCP remoto en Cloud Functions

Fecha: 2026-12-04 · Estado: Aceptado (se implementa en el paso 7)

## Contexto

Las rutinas las arma una IA (hoy, un proyecto en claude.ai). Se quiere que cualquier IA compatible con
MCP lea el historial y cree sesiones, y que el usuario solo las siga en el gym. Los conectores de
claude.ai (web y celular) solo aceptan servidores MCP remotos con HTTPS y OAuth.

## Decisión

- Un servidor MCP remoto en `apps/mcp`, desplegado en Cloud Functions de cada proyecto (dev, uat,
  prod), protegido con OAuth y con acceso solo a los datos del usuario que inició sesión.
- Herramientas de lectura: sesiones, historial por ejercicio, catálogo y resumen de progreso.
- Herramientas de escritura: crear una sesión planeada y ajustar el plan de una sesión no iniciada.
- La IA **no puede** modificar el registro: series hechas, pesos reales y notas. La IA planea y el
  usuario registra.

## Alternativas

- **Cloudflare Workers**: gratis sin tarjeta y con mejores plantillas de MCP con OAuth. Descartado
  porque exige guardar fuera de Google una llave de cuenta de servicio con acceso total a la base, y
  suma una segunda plataforma en tres ambientes.
- **MCP local (stdio)**: no funciona con los conectores de claude.ai.

## Consecuencias

- Cloud Functions requiere el plan Blaze, con tarjeta. El uso esperado cabe en la cuota gratis. Se
  configura una alerta de presupuesto de 1 USD.
- La función usa las credenciales de su propio proyecto: no hay llaves que guardar.
- El OAuth para el conector lleva más trabajo propio que en Cloudflare. Los detalles se verifican en
  la documentación vigente al implementarlo.
