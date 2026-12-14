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

// La gráfica viaja como un solo HTML: el recuadro del chat no puede pedir archivos aparte.
const leer = (ruta) => readFileSync(`${raiz}/${ruta}`, 'utf8');
const { outputFiles } = await build({
  entryPoints: [`${raiz}/src/vista/main.ts`],
  bundle: true,
  write: false,
  minify: true,
  platform: 'browser',
  target: 'es2023',
  format: 'esm',
});
const guion = outputFiles[0].text.replaceAll('</script', '<\\/script');
const estilos = leer('../web/src/presentation/styles/tokens.css') + leer('src/vista/grafica.css');
writeFileSync(
  `${raiz}/dist/grafica.html`,
  `<!doctype html><html lang="es"><meta charset="utf-8"><style>${estilos}</style><body><p>Cargando…</p><script type="module">${guion}</script></body></html>`,
);

const paquete = {
  name: 'irongrind-funciones',
  private: true,
  type: 'module',
  main: 'index.js',
  engines: { node: '22' },
  dependencies: Object.fromEntries(externas.map((nombre) => [nombre, dependencies[nombre]])),
};
writeFileSync(`${raiz}/dist/package.json`, `${JSON.stringify(paquete, null, 2)}\n`);
