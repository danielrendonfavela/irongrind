import {
  anotarMarca,
  borrarSesion,
  corregirMarca,
  listarRecords,
  marcaSchema,
  verRecord,
  type ArchivosDeUsuario,
} from '@irongrind/core';
import type { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';
import { comoResultado, comoTexto, fallo } from './respuesta';

export const INSTRUCCIONES_PRS = `Un PR es un récord personal, no un pull request.
- Los récords no se guardan: salen de las sesiones de gym, de los workouts de CrossFit y de los PRs
  que el usuario anotó a mano. Los pesos de los récords van en libras.
- Si te dice un PR que no está en ninguna sesión, anótalo con anotar_pr.
- Un PR que salió de una sesión se corrige en esa sesión, no con corregir_pr.`;

const PEDIR_PERMISO = 'Pide permiso explícito al usuario antes de usarla.';

export function registrarPrs(servidor: McpServer, archivos: ArchivosDeUsuario): void {
  const soloLectura = { readOnlyHint: true };

  servidor.registerTool(
    'listar_prs',
    {
      description:
        'Los récords personales: el máximo de cada levantamiento (probado, o estimado si salió ' +
        'de una serie de varias reps) y la mejor vez de cada WOD. Los anotados a mano traen su id.',
      annotations: soloLectura,
    },
    async () => comoTexto(await listarRecords(archivos)),
  );

  servidor.registerTool(
    'ver_pr',
    {
      description:
        'Un levantamiento: cada serie con peso, la más reciente primero, y cómo subió su máximo.',
      inputSchema: z.object({ nombre: z.string() }),
      annotations: soloLectura,
    },
    async ({ nombre }) => {
      const lift = await verRecord(archivos, nombre);
      return lift ? comoTexto(lift) : fallo([`No hay series con peso de "${nombre}".`]);
    },
  );

  registrarCambios(servidor, archivos);
}

function registrarCambios(servidor: McpServer, { marcas }: ArchivosDeUsuario): void {
  const destructiva = { readOnlyHint: false, destructiveHint: true };

  servidor.registerTool(
    'anotar_pr',
    {
      description:
        'Anota un PR sin la sesión completa: levantamiento (en inglés, como en ' +
        'catalogo_ejercicios), fecha, peso, unidad y reps (10 o menos).',
      inputSchema: z.object({ marca: marcaSchema }),
      annotations: { readOnlyHint: false, destructiveHint: false },
    },
    async ({ marca }) => comoResultado(await anotarMarca(marcas, marca)),
  );

  servidor.registerTool(
    'corregir_pr',
    {
      description:
        'Reemplaza un PR anotado a mano (su id sale en listar_prs). Envíalo completo. Queda un ' +
        `respaldo. ${PEDIR_PERMISO}`,
      inputSchema: z.object({ id: z.string(), marca: marcaSchema }),
      annotations: destructiva,
    },
    async ({ id, marca }) => comoResultado(await corregirMarca(marcas, id, marca)),
  );

  servidor.registerTool(
    'borrar_pr',
    {
      description: `Borra un PR anotado a mano. Queda un respaldo. ${PEDIR_PERMISO}`,
      inputSchema: z.object({ id: z.string() }),
      annotations: destructiva,
    },
    async ({ id }) => comoResultado(await borrarSesion(marcas, id)),
  );
}
