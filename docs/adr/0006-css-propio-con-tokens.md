# 0006. CSS Modules con tokens, sin Tailwind

Fecha: 2026-12-04 · Estado: Aceptado

## Contexto

`Rack.html` ya tiene una identidad visual con intención: tipografía condensada de hoja de
entrenamiento, fondo gris salvia y un solo acento. Con estilos escritos por IA, el riesgo es que la
app nueva derive hacia el aspecto genérico de plantilla.

## Decisión

- Los colores, la tipografía y las medidas viven en `apps/web/src/presentation/styles/tokens.css`,
  tomados del diseño original. Su significado está en `docs/DESIGN.md`.
- Cada componente tiene su `.module.css` y solo usa `var(--token)`.
- Stylelint prohíbe colores sueltos, medidas en px fuera de los tokens, degradados y sombras.

## Alternativas

- **Tailwind**: rápido de escribir, pero con IA tiende a la paleta y los radios por defecto
  (`indigo-500`, `rounded-2xl`, `shadow-lg`), que es justo el aspecto que se quiere evitar.
- **Una librería de componentes** (shadcn, MUI): impone su propio lenguaje visual.

## Consecuencias

- La app nueva se ve como la original.
- Agregar un color o una medida obliga a tocar `tokens.css` y `DESIGN.md`. Es intencional.
