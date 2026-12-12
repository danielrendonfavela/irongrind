# 0013. Las marcas anotadas a mano van en su propia colección

Fecha: 2026-12-10 · Estado: Aceptado. Complementa al 0012.

## Contexto

Los récords se calculan de las series de gym y de los workouts. Se quiere anotar un PR sin tener la
sesión completa: un levantamiento, un peso, las reps y la fecha.

## Decisión

- Un documento por marca en `users/{uid}/marcas/{id}`, con su propio `schemaVersion`.
- Los récords siguen sin guardarse: se calculan al leer, juntando las tres fuentes.
- El dueño puede borrar sus marcas; así se corrige una mal escrita.

## Alternativas

- **Inventar una sesión de gym o un workout con una sola serie**: ensuciaría el calendario con días
  en los que no se entrenó.
- **Guardar el récord de cada levantamiento**: habría que recalcularlo cada vez que cambia una
  sesión.

## Consecuencias

- La pestaña PRs lee una colección más.
- La IA todavía no ve ni anota estas marcas: el servidor MCP no se cambió.

## Actualización (2026-12-12)

El servidor MCP ya ve y cambia estas marcas: `listar_prs`, `ver_pr`, `anotar_pr`, `corregir_pr` y
`borrar_pr`. Corregir o borrar deja un respaldo en `users/{uid}/respaldosMarcas`, como con las
sesiones, y `restaurar_respaldo` lo devuelve.
