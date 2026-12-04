---
name: git-flow
description: Ramas, commits, PRs y promoción entre ambientes (develop, uat, prod) en IronGrind. Usar antes de crear una rama, hacer commit, abrir un PR o promover cambios a uat o prod.
---

# Git flow de IronGrind

## Ramas

| Rama      | Ambiente                                 | Se despliega a                    |
| --------- | ---------------------------------------- | --------------------------------- |
| `develop` | dev                                      | proyecto Firebase `irongrind-dev` |
| `uat`     | pruebas en el iPhone antes de producción | `irongrind-uat`                   |
| `prod`    | la app que se usa en el gym              | `irongrind-prod`                  |

Las tres están protegidas: sin push directo, sin force push, sin borrarlas.

Trabajo nuevo: `feat/<issue>-<tema>` o `fix/<issue>-<tema>`, siempre desde `develop` actualizado.

## Commits

Conventional Commits en español: `feat(core): calcular volumen por sesión`,
`fix(web): el temporizador no sonaba tras desbloquear`. Tipos: `feat`, `fix`, `refactor`, `test`,
`docs`, `chore`, `ci`. Un commit hace una cosa.

## Promoción

1. `feat/*` o `fix/*` → PR a `develop`. El CI tiene que pasar y el usuario hace el merge.
2. `develop` → PR a `uat` cuando hay algo que probar en el iPhone.
3. `uat` → PR a `prod` cuando se probó en uat.

Se promueve con PRs de rama completa, no con cherry-pick: así las tres ramas nunca divergen.

Hotfix urgente: `fix/*` desde `prod` → PR a `prod`, y después PR de `prod` a `develop` para no
perder el arreglo.

## Nunca

- Hacer merge, push a ramas protegidas ni activar auto-merge sin que el usuario lo pida.
- Saltar hooks (`--no-verify`).
- Dejar ramas sin uso al terminar: borrarlas después del merge.
