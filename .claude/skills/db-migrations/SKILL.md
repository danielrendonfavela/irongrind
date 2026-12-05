---
name: db-migrations
description: Cómo cambiar la forma de los documentos de Firestore en IronGrind sin romper datos existentes (schemaVersion, migración al leer, scripts). Usar antes de agregar, quitar o renombrar campos de un documento guardado.
---

# Cambios de esquema en Firestore

Firestore no tiene esquema propio. El esquema vive en `packages/core` (tipos de dominio + validación
en la frontera) y cada documento guardado lleva `schemaVersion`.

## Agregar o cambiar un campo

1. Sube la constante de versión del documento en `packages/core`.
2. Escribe la función de migración de la versión N a la N+1. Es pura y está en el dominio, con
   pruebas: un documento v_N de ejemplo entra y sale el v_N+1 esperado.
3. El repositorio de infraestructura aplica la migración al **leer**: los documentos viejos se
   actualizan solos la siguiente vez que se guardan.
4. Si las reglas de Firestore validan ese campo, actualízalas en el mismo PR, con prueba en el
   emulador.

## Cuándo hace falta un script

Solo si la app necesita consultar por el campo nuevo (un `where` u `orderBy`) y los documentos viejos
deben tenerlo ya. En ese caso, un script en `scripts/migraciones/` que:

- Sea idempotente: correrlo dos veces no cambia nada la segunda vez.
- Corra primero en `irongrind-dev` y después en `irongrind-uat`, que tiene los datos reales.
- Tenga modo de prueba (`--dry-run`) que solo reporte qué cambiaría.

## Nunca

- Borrar o renombrar un campo en el mismo PR que deja de leerlo. Primero se deja de usar, y se
  borra en un PR posterior.
- Correr un script contra `irongrind-uat` o `irongrind-prod` sin que el usuario lo apruebe en ese
  momento.
