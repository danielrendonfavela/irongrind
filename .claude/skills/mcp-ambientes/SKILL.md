---
name: mcp-ambientes
description: Cambiar WorkOS Staging entre irongrind-uat e irongrind-dev para probar el servidor MCP. Usar antes de conectar un asistente a dev, al regresarlo a uat, o si la conexión falla con "No se pudo completar".
---

# MCP entre ambientes

WorkOS Staging atiende a un solo ambiente a la vez. Lo normal es `uat`, la app de diario; `dev` es
temporal y **siempre se regresa a `uat`** al terminar de probar.

## Reglas

- Solo el ambiente Staging de WorkOS, nunca Production. Con el conector de WorkOS, `whoami` da su id.
- Antes de cambiar algo, decir qué va a cambiar y esperar el sí del usuario. Mientras apunte a `dev`
  no se puede conectar nada a `uat`.
- Las claves `sk_` no se piden ni se muestran.
- El repo es público: no escribir aquí correos, UIDs ni ids de WorkOS.

## Qué se cambia

`<proyecto>` es `irongrind-dev` o `irongrind-uat`.

1. **Dirección de inicio de sesión** (`updateAuthkitExternalLoginUri`):
   `https://<proyecto>.firebaseapp.com/conectar`.
2. **ID externo de cada usuario** (`users` y luego `updateUser`): debe ser su UID en el Firebase de
   `<proyecto>`, que es distinto en cada uno. Emparejar por correo. Si se omite, WorkOS rechaza la
   conexión y el servidor responde 502 en `/oauth/completar`.
3. **Dirección del MCP por defecto** (`authkitOauthResources` y `setAuthkitOauthResources`):
   `https://<proyecto>.firebaseapp.com/mcp`. La operación reemplaza la lista entera: enviar las dos
   direcciones con su `id` y cambiar solo `isDefault`.

Sin el conector, los mismos datos se cambian a mano en el panel de WorkOS.

## Comprobar

- Leer de nuevo los tres valores.
- La cuenta debe estar en `permitidos/{uid}` del proyecto.
- El usuario conecta desde su asistente con `https://<proyecto>.firebaseapp.com/mcp` y pide listar
  sus sesiones.
- Si falla, revisar los registros: `npx firebase-tools functions:log --project <proyecto>`.
