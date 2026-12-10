import {
  duracionMin,
  historialEjercicio,
  resumirSesiones,
  type ArchivoCrossfit,
  type ArchivoSesiones,
} from '@irongrind/core';
import type { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';
import { comoTexto, fallo } from './respuesta';

const soloLectura = { readOnlyHint: true };

export function registrarLectura(
  servidor: McpServer,
  archivo: ArchivoSesiones,
  crossfit: ArchivoCrossfit,
): void {
  servidor.registerTool(
    'listar_sesiones',
    {
      description: 'Todas las sesiones de gym, de la más reciente a la más antigua, resumidas.',
      annotations: soloLectura,
    },
    async () => comoTexto(await resumirSesiones(archivo)),
  );

  servidor.registerTool(
    'ver_sesion',
    {
      description:
        'Una sesión completa: el plan y lo registrado (pesos, reps, RIR, notas, molestias, RPE) y su duración en minutos sin contar las pausas.',
      inputSchema: z.object({ id: z.string() }),
      annotations: soloLectura,
    },
    async ({ id }) => {
      const sesion = await archivo.obtener(id);
      return sesion
        ? comoTexto({ ...sesion, duracionMin: duracionMin(sesion.registro) })
        : fallo([`No existe la sesión "${id}".`]);
    },
  );

  servidor.registerTool(
    'historial_ejercicio',
    {
      description:
        'Cada vez que se hizo un ejercicio, la más reciente primero. Úsalo para decidir cargas.',
      inputSchema: z.object({ nombre: z.string() }),
      annotations: soloLectura,
    },
    async ({ nombre }) => comoTexto(await historialEjercicio(archivo, nombre)),
  );

  registrarListaDeRespaldos(servidor, archivo, crossfit);
}

function registrarListaDeRespaldos(
  servidor: McpServer,
  archivo: ArchivoSesiones,
  crossfit: ArchivoCrossfit,
): void {
  servidor.registerTool(
    'listar_respaldos',
    {
      description:
        'Copias guardadas antes de cada cambio o borrado, de gym y de CrossFit, la más reciente primero.',
      annotations: soloLectura,
    },
    async () => {
      const deGym = (await archivo.respaldos()).map((r) => ({
        ...r,
        titulo: r.sesion.plan.titulo,
      }));
      const deCrossfit = (await crossfit.respaldos()).map((r) => ({
        ...r,
        titulo: r.sesion.nombre ?? `CrossFit del ${r.sesion.fecha}`,
      }));
      return comoTexto(
        [...deGym, ...deCrossfit]
          .sort((a, b) => b.creado.localeCompare(a.creado))
          .map(({ id, motivo, creado, sesion, titulo }) => ({
            id,
            motivo,
            creado,
            sesionId: sesion.id,
            titulo,
          })),
      );
    },
  );
}
