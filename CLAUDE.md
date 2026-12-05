# IronGrind

App personal para seguir rutinas de gym en el iPhone (PWA). Una IA arma las rutinas a través de un
servidor MCP; el usuario las sigue y registra en el gym. Las decisiones de fondo están en `docs/adr/`;
léelas antes de proponer cambiar alguna.

## Stack

React + TypeScript (estricto) + Vite, Firebase (Auth, Firestore, Hosting, Functions para el MCP),
Vitest. Monorepo con npm workspaces.

```
packages/core/src/domain/       Reglas del gym puras: sin React, Firebase ni navegador
packages/core/src/esquemas/     Validación con zod de datos de afuera (IA, Firestore, Rack) contra el dominio
packages/core/src/application/  Casos de uso y contratos (puertos) que la infraestructura implementa
packages/core/src/pruebas/      Fábricas de datos para las pruebas
apps/web/src/infrastructure/    Adaptadores: Firestore, Auth, Wake Lock, audio
apps/web/src/presentation/      Componentes React
apps/web/src/main.tsx           Raíz de composición: el único lugar que conecta infraestructura y UI
apps/mcp/                       Servidor MCP: herramientas para que una IA lea y gestione rutinas
legacy/Rack.html                Versión original (se llamaba Rack); referencia de comportamiento hasta terminar la migración
```

Las dependencias solo apuntan hacia adentro. `npm run deps:check` lo verifica.

El dominio es inmutable: cada función recibe el estado y devuelve uno nuevo. El tiempo entra como
parámetro (`ahora: Date`), nunca con `new Date()` dentro del dominio, para que las pruebas sean
deterministas.

## Comandos

- `npm run check`: todo lo que corre el CI. Debe pasar antes de dar algo por terminado.
- `npm run dev`, `npm test`, `npm run test:watch`.
- `npm run dev:demo`: la app con datos en memoria, sin Firebase. Para revisar la UI.
- `npm run test:emulador`: reglas de Firestore y repositorio. Necesita Java 21; si no lo hay, las corre
  el CI.

## Idioma

- Conversación, docs, commits y textos de la UI en español.
- Nombres del dominio en español, como el usuario los dice: `Sesion`, `Serie`, `Ejercicio`, `descanso`.
  Sufijos técnicos en inglés: `SesionRepository`, `useSesion`.

## Reglas anti-slop (obligatorias)

Código:

- Nada de abstracciones "por si acaso". Un puerto existe solo donde hay una frontera real
  (Firestore, Auth, APIs del navegador, reloj). Una interfaz con una sola implementación y sin
  frontera es ruido.
- Comentarios solo para el porqué. Nunca narrar lo que el código ya dice.
- Sin `try/catch` defensivos: los errores se manejan donde se pueden resolver o mostrar.
- Sin código comentado, sin `utils/` de cajón de sastre, sin duplicar funciones existentes.
- Cada dependencia nueva se justifica en el PR.
- Pruebas sobre comportamiento del dominio ("una serie de aproximación no suma volumen"), no
  pruebas de relleno ni snapshots.
- No inventar APIs: ante la duda, verificar la documentación de la versión instalada.

Visual (sistema en `docs/DESIGN.md`):

- Colores, tipografía y medidas solo vía tokens de `tokens.css`. Stylelint lo hace cumplir.
- Sin degradados, sombras decorativas, efecto vidrio, emojis como íconos ni animaciones de adorno.
  El movimiento solo da retroalimentación.
- No crear componentes nuevos si uno existente resuelve el caso.
- Diseñar con datos reales y con el contexto del gym: una mano, sudado, entre series. Toques de
  al menos `--toque-min`.
- Todo PR que toque la UI incluye capturas a tamaño iPhone en claro y oscuro.

Documentación: prosa corta y directa. Sin muros de emojis ni frases de marketing.

## Flujo de trabajo

Detalle en los skills `git-flow`, `issue-workflow` y `db-migrations` de `.claude/skills/`.

- Nunca push directo a `develop`, `uat` ni `prod`. Todo entra por PR, y el merge lo hace el usuario.
- PRs chicos, de una cosa. La descripción explica en español simple qué cambió y por qué.
- Antes de pedir merge: `npm run check` en verde y `/code-review`.

## Definición de terminado

- `npm run check` pasa.
- El comportamiento se verificó de verdad (navegador o iPhone), no "debería funcionar".
- Si la decisión cambia la arquitectura, hay un ADR nuevo en `docs/adr/`.
