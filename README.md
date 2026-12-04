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

## Instalar en el iPhone

Abrir la app publicada en Safari y usar Compartir → "Añadir a pantalla de inicio". Una versión nueva
se aplica al cerrar la app por completo y volver a abrirla.

## Documentación

- [CLAUDE.md](CLAUDE.md): estructura, reglas de código y flujo de trabajo.
- [docs/adr/](docs/adr/): decisiones de arquitectura.
- [docs/DESIGN.md](docs/DESIGN.md): sistema visual.
