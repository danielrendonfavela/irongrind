# 0010. Servidor MCP con control completo y OAuth vía WorkOS

Fecha: 2026-12-04 · Estado: Aceptado. Reemplaza al 0005.

## Contexto

El 0005 planeaba un servidor MCP en Cloud Functions que no podía tocar lo registrado. El usuario
quiere que la IA gestione todo, pidiendo permiso para cambiar su historial, y entrar con OAuth.

## Decisión

- El servidor vive en `apps/mcp`, se publica en Cloud Functions y reutiliza las reglas de `core`.
- La IA puede leer todo, crear rutinas y editar las que no tengan ninguna anotación.
- Ajustar el plan de una sesión con anotaciones es una herramienta aparte, destructiva: conserva lo
  hecho en los ejercicios que sigan con el mismo nombre.
- Corregir lo registrado, borrar sesiones y restaurar respaldos son herramientas aparte, marcadas
  como destructivas: el permiso se pide en el chat (aprobación por herramienta del cliente).
- Antes de cambiar o borrar una sesión el servidor guarda un respaldo que se puede restaurar.
- Autorización: WorkOS AuthKit con Standalone Connect. El usuario sigue entrando con su cuenta de
  Firebase; el `sub` del token es su UID. Solo entran cuentas de `permitidos` (0009).

## Alternativas

- **Clave secreta en un encabezado**: la acepta claude.ai y es mucho más simple. Descartada por el
  usuario: con control completo, una clave filtrada permitiría borrar sin pasar por el chat.
- **Servidor de autorización propio**: el SDK de MCP dejó congeladas sus piezas para eso y recomienda
  un proveedor dedicado.
- **Aprobar los cambios dentro de la app**: candado independiente del cliente de IA, pero obliga a
  salir del chat.

## Consecuencias

- El permiso depende de la configuración del cliente: con "permitir siempre" deja de preguntar. Los
  respaldos son la red de seguridad.
- Un servicio externo más (WorkOS) y el plan Blaze de Firebase.
- Cerrar sesión en Firebase no revoca el acceso concedido a la IA; se revoca en WorkOS.
