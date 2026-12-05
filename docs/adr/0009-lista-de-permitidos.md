# 0009. Solo las cuentas de una lista pueden usar la base

Fecha: 2026-12-04 · Estado: Aceptado

## Contexto

La app es personal, pero el login con Google deja crear sesión a cualquiera. No podría ver datos
ajenos, pero sí guardar los suyos y gastar la cuota del proyecto.

## Decisión

Las reglas de Firestore exigen que exista `permitidos/{uid}`. La lista se administra a mano en la
consola de cada proyecto y ningún cliente puede leerla ni escribirla.

## Alternativas

- **Correo permitido escrito en las reglas**: dejaría el correo en un repo público.
- **Desactivar el registro en la consola**: depende de un ajuste que no se versiona ni se prueba.

## Consecuencias

- Dar acceso a otra persona es crear un documento.
- Cada lectura o escritura cuenta una lectura extra para comprobar la lista.
- Una cuenta sin acceso ve su ID en pantalla, que es lo que hay que agregar.
