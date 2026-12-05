# IronGrind

App personal para seguir rutinas de gym desde el iPhone. Una IA arma las rutinas; aquí se siguen y se
registran series, pesos y descansos.

## Desarrollo

Requiere Node 22.

```sh
npm install
npm run dev     # app en http://localhost:5173; sin apps/web/.env.local usa los emuladores
npm run emuladores  # Firebase local (necesita Java 21), en otra terminal
npm run check   # todo lo que valida el CI
```

## Publicar

Se publica solo desde GitHub Actions: cada merge a `develop`, `uat` o `prod` despliega la app y
las reglas en el proyecto de ese ambiente. Cada ambiente de GitHub (`dev`, `uat`, `prod`) necesita las
variables `FIREBASE_PROJECT_ID`, `FIREBASE_API_KEY`, `FIREBASE_AUTH_DOMAIN` y `FIREBASE_APP_ID`, y el
secreto `FIREBASE_SERVICE_ACCOUNT`. Para dar acceso a una cuenta: crear el documento
`permitidos/{UID}` en Firestore.

La app de diario es la de `uat`; `dev` es para probar y `prod` está en pausa (ADR 0011).

### Servidor MCP

Se publica junto con la app cuando el ambiente de GitHub tiene la variable `AUTHKIT_DOMAIN`. Esa
variable va **al final**: antes hacen falta Blaze, el secreto y los permisos, o el despliegue falla.
Requiere el plan Blaze y el secreto `WORKOS_API_KEY` en Firebase. La URL del conector es
`https://<proyecto>.firebaseapp.com/mcp`. WorkOS atiende a un ambiente a la vez: normalmente `uat`
(skill `mcp-ambientes`).

## Instalar en el iPhone

Abrir la app publicada en Safari y usar Compartir → "Añadir a pantalla de inicio". Una versión nueva
entra al abrir la app, si todavía no has tocado nada; si no, la siguiente vez.

## Documentación

- [CLAUDE.md](CLAUDE.md): estructura, reglas de código y flujo de trabajo.
- [docs/adr/](docs/adr/): decisiones de arquitectura.
- [docs/DESIGN.md](docs/DESIGN.md): sistema visual.
