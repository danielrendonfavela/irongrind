# 0008. Un documento por sesión, sin catálogo de ejercicios por ahora

Fecha: 2026-12-04 · Estado: Aceptado

## Contexto

Hay que guardar el plan que arma la IA y lo que el usuario registra, funcionar sin señal en el gym y
responder "la última vez que hice este ejercicio".

## Decisión

- Un documento por sesión en `users/{uid}/sesiones/{id}`: `schemaVersion`, `plan` y `registro`.
- La forma completa se valida en `packages/core`. Las reglas de Firestore solo garantizan que cada
  quien accede a lo suyo y que el documento tiene esa estructura.
- "Última vez" se calcula en la app a partir de las sesiones, comparando el nombre del ejercicio
  sin acentos ni mayúsculas.
- La app usa la caché persistente de Firestore para leer y registrar sin conexión.

## Alternativas

- **Catálogo `users/{uid}/ejercicios` con id estable y `ultimaVez` precalculada** (se había
  propuesto antes de escribir el dominio). Se pospone: con pocas sesiones, calcularlo es inmediato, y
  el catálogo obliga a mantener dos datos sincronizados.
- **Una colección de series**: permite consultas finas, pero guardar una sesión dejaría de ser
  atómico y cada sesión costaría decenas de lecturas.

## Consecuencias

- Si la IA nombra distinto un mismo ejercicio, "última vez" no lo reconoce.
- La app descarga todas las sesiones del usuario. Revisar este ADR si ese historial se vuelve lento
  o si hacen falta gráficas de progreso por ejercicio.
