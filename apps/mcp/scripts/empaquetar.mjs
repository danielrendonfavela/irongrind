/*
 * Cloud Functions no entiende los workspaces del monorepo: se empaqueta todo (incluido core) en un
 * archivo, y quedan fuera solo las librerías de Firebase, que se instalan en la nube.
 */
import { build } from 'esbuild';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const externas = ['firebase-admin', 'firebase-functions'];
const { dependencies } = JSON.parse(readFileSync(`${raiz}/package.json`, 'utf8'));

rmSync(`${raiz}/dist`, { recursive: true, force: true });
await build({
  entryPoints: [`${raiz}/src/index.ts`],
  outfile: `${raiz}/dist/index.js`,
  bundle: true,
  platform: 'node',
  target: 'node22',
  format: 'esm',
  external: externas.flatMap((nombre) => [nombre, `${nombre}/*`]),
  // Algunas dependencias usan require(), que no existe en módulos ES.
  banner: {
    js: "import { createRequire } from 'node:module';\nconst require = createRequire(import.meta.url);",
  },
});

const paquete = {
  name: 'irongrind-funciones',
  private: true,
  type: 'module',
  main: 'index.js',
  engines: { node: '22' },
  dependencies: Object.fromEntries(externas.map((nombre) => [nombre, dependencies[nombre]])),
};
writeFileSync(`${raiz}/dist/package.json`, `${JSON.stringify(paquete, null, 2)}\n`);
