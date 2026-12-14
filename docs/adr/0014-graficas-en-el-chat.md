# 0014. Gráficas dentro del chat con MCP Apps

Fecha: 2026-12-13 · Estado: Aceptado

## Contexto

Al preguntar por el progreso, el asistente contesta con una lista de números y la tendencia no se ve.
La extensión MCP Apps permite que una herramienta traiga una vista HTML que el chat dibuja.

## Decisión

- Una herramienta aparte, `grafica_ejercicio`, con su vista en `apps/mcp/src/vista`.
  `historial_ejercicio` sigue igual, para que armar una rutina no llene el chat de gráficas.
- La vista se empaqueta en un solo HTML y usa los colores de `tokens.css` de la app.
- El protocolo entre la vista y el chat lo resuelve `@modelcontextprotocol/ext-apps`.

## Consecuencias

- Hay una segunda interfaz que mantener, además de la app.
- Un chat sin MCP Apps recibe los mismos datos como texto.
