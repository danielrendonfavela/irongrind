# 0011. uat es la app de diario y prod queda en pausa

Fecha: 2026-12-04 · Estado: Aceptado. Reemplaza al 0004.

## Contexto

El 0004 planteaba tres ambientes, con `prod` como la app del gym. Quien programa, prueba y usa la app
es la misma persona, y todavía está cambiando rápido. Además, WorkOS pide tarjeta para su ambiente de
producción y su ambiente gratuito (Staging) admite una sola dirección de inicio de sesión.

## Decisión

- `develop` → `irongrind-dev` para probar. `uat` → `irongrind-uat` es la app que se usa en el gym,
  con los datos reales.
- `prod` queda publicado pero sin uso, hasta que la app esté estable y bien terminada.
- Flujo: `feat/*` o `fix/*` → PR a `develop` → PR a `uat`. El merge siempre lo hace el usuario.
- El servidor MCP de `uat` usa WorkOS Staging. Para probar algo del MCP en `dev` se cambia WorkOS
  temporalmente (skill `mcp-ambientes`).

## Alternativas

- **Un solo ambiente**: cada cambio llegaría directo a los datos reales.
- **Usar ya `prod`**: obliga a pasar por tres promociones por cambio sin que alguien más pruebe en
  medio.
- **WorkOS Production**: tiene el mismo uso gratuito para este caso, pero exige tarjeta.

## Consecuencias

- Las pruebas nunca tocan los datos de `irongrind-uat`.
- `dev` y `uat` no pueden conectar asistentes al mismo tiempo.
- Staging es un ambiente pensado para pruebas: si WorkOS lo limita, hay que pasar a Production.
- Al reactivar `prod` habrá que mover los datos y escribir un ADR nuevo.
