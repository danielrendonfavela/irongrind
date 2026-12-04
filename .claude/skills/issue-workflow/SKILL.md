---
name: issue-workflow
description: Cómo pasar de una idea o bug a un PR en IronGrind (issue, rama, implementación, verificación, PR). Usar cuando el usuario pide una funcionalidad nueva o reporta un bug.
---

# De issue a PR

1. **Issue en GitHub** (`gh issue create`), corto:
   - Qué y por qué, en una o dos frases.
   - Criterios de aceptación como casos concretos ("al marcar la última serie, el descanso
     muestra el siguiente ejercicio").
   - Si toca datos: qué colección y si necesita migración (skill `db-migrations`).

   Si la idea no venía clara, muéstraselo al usuario antes de crearlo.

2. **Rama** desde `develop`: `feat/<n>-<tema>` o `fix/<n>-<tema>` (skill `git-flow`). Si hay otro
   trabajo en curso, usar un worktree.

3. **Implementar de adentro hacia afuera**: dominio con pruebas → caso de uso → infraestructura → UI.
   Un issue grande se parte en varios PRs que se puedan revisar solos.

4. **Verificar**:
   - `npm run check` en verde.
   - Probar el comportamiento real en el navegador. Si toca la UI, capturas a tamaño iPhone
     (375×812) en claro y oscuro.
   - `/code-review` y corregir lo que encuentre.

5. **PR a `develop`** con `Closes #<n>`. La descripción dice, en español simple, qué cambió, por qué
   y cómo se probó. El usuario lo revisa y hace el merge.

No hay que escribir documento de diseño por issue. Solo un ADR si la decisión cambia la
arquitectura.
