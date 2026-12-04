# 0003. Clean architecture en un monorepo

Fecha: 2026-12-04 · Estado: Aceptado

## Contexto

Habrá dos puertas de entrada a las mismas reglas: la app que se usa en el gym y un servidor MCP para
que una IA arme rutinas (0005). Las dos deben validar y calcular igual.

## Decisión

Monorepo con npm workspaces:

- `packages/core`: dominio (reglas puras del gym) y aplicación (casos de uso y puertos). No depende de
  React, Firebase ni el navegador.
- `apps/web`: infraestructura (adaptadores de Firebase y del navegador) y presentación (React).
- `apps/mcp`: el servidor MCP, que reutiliza `core`.

Las dependencias solo apuntan hacia adentro. `dependency-cruiser` lo verifica en cada PR.

Los puertos (interfaces) solo existen donde hay una frontera real: persistencia, login, APIs del
navegador y reloj. No se crean interfaces para todo.

## Alternativas

- **Un solo paquete organizado por features**, como CRM_Odontologo: más simple, pero el servidor MCP
  tendría que copiar las reglas o importar código que trae React.
- **Repos separados**: obliga a publicar `core` como paquete y versionarlo, sin beneficio para un
  proyecto de una persona.

## Consecuencias

- El esquema que valida una rutina es el mismo en la app y en el MCP.
- Las reglas del dominio se prueban sin navegador ni base de datos, en milisegundos.
- Más carpetas que un proyecto plano. Se acepta a cambio de que la regla de capas sea verificable.
