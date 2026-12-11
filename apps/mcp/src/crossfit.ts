import {
  borrarSesion,
  CATALOGO,
  corregirCrossfit,
  crearCrossfit,
  crossfitSchema,
  listarCrossfit,
  verCrossfit,
  type ArchivoCrossfit,
} from '@irongrind/core';
import type { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';
import { comoResultado, comoTexto, fallo } from './respuesta';

export const INSTRUCCIONES_CROSSFIT = `También guarda sus workouts de CrossFit, que se registran
ya hechos, casi siempre a partir de una foto de la pizarra del box.
- Una sesión es una lista de bloques; cada parte con su propio reloj es un bloque.
- Usa los nombres en inglés de catalogo_ejercicios. Si un ejercicio no está, escríbelo en inglés.
- "ejercicios" es lo que pedía el box. Si el usuario lo escaló, deja lo prescrito y pon en
  "escalado" lo que hizo, en una o varias partes.
- "buyIn" y "buyOut" son lo que se hace una sola vez, antes o después de las rondas.
- Si las rondas no traen los mismos ejercicios (ronda 1: 800 m y snatch; ronda 2: 800 m y burpees),
  es UN solo bloque con "rondas": pon "ronda" (desde 1) en lo que va solo en esa ronda y déjalo
  fuera en lo que se repite en todas. Las reps de cada ronda van en "resultado.repsPorRonda". No lo
  partas en varios bloques ni pongas todo junto sin "ronda".
- Los rest van donde ocurren. Entre rondas o sets: "descansoSeg" del bloque. Entre un bloque y el
  siguiente: "descansoDespuesSeg" del primero. En medio de los ejercicios: un ejercicio "Rest" en su
  lugar, con "medida" "min" o "seg".
- Los tiempos van en segundos. "cantidad" y "peso" son listas: un valor, o uno por ronda o serie.
- Con mancuernas o kettlebells, el peso es el de cada una.
- Todo el resultado es opcional: no inventes lo que no te dijo. Usa "aproximado", "llegoHasta" (no
  terminó) o "pasadoDelCap" (terminó después del time cap) cuando aplique. Si se pasó del cap y no midió su
  tiempo, no pongas "tiempoSeg": si te da un aproximado, anótalo en "notas".
- Si no tiene nombre, puedes ponerle uno corto que lo describa.`;

export function registrarCrossfit(servidor: McpServer, archivo: ArchivoCrossfit): void {
  registrarLectura(servidor, archivo);
  registrarCambios(servidor, archivo);
}

function registrarLectura(servidor: McpServer, archivo: ArchivoCrossfit): void {
  const soloLectura = { readOnlyHint: true };

  servidor.registerTool(
    'catalogo_ejercicios',
    {
      description:
        'Los ejercicios que la app conoce, en inglés, con el tipo de dato que se anota de cada uno.',
      annotations: soloLectura,
    },
    () => comoTexto(CATALOGO),
  );

  servidor.registerTool(
    'listar_crossfit',
    {
      description: 'Todos los workouts de CrossFit completos, del más reciente al más antiguo.',
      annotations: soloLectura,
    },
    async () => comoTexto(await listarCrossfit(archivo)),
  );

  servidor.registerTool(
    'ver_crossfit',
    {
      description:
        'Un workout de CrossFit y las otras veces que se hizo alguno de sus bloques, con su resultado.',
      inputSchema: z.object({ id: z.string() }),
      annotations: soloLectura,
    },
    async ({ id }) => {
      const sesion = await verCrossfit(archivo, id);
      return sesion ? comoTexto(sesion) : fallo([`No existe la sesión "${id}".`]);
    },
  );
}

function registrarCambios(servidor: McpServer, archivo: ArchivoCrossfit): void {
  const destructiva = { readOnlyHint: false, destructiveHint: true };

  servidor.registerTool(
    'crear_crossfit',
    {
      description:
        'Registra un workout de CrossFit. Responde con las otras veces que el usuario ya lo hizo: ' +
        'cuéntaselo si hay alguna.',
      inputSchema: z.object({ sesion: crossfitSchema }),
      annotations: { readOnlyHint: false, destructiveHint: false },
    },
    async ({ sesion }) => comoResultado(await crearCrossfit(archivo, sesion)),
  );

  servidor.registerTool(
    'corregir_crossfit',
    {
      description:
        'Reemplaza un workout de CrossFit, por ejemplo para ponerle nombre o anotar el resultado. ' +
        'Envíalo completo (obtenlo con ver_crossfit). Pide permiso explícito al usuario antes de usarla.',
      inputSchema: z.object({ id: z.string(), sesion: crossfitSchema }),
      annotations: destructiva,
    },
    async ({ id, sesion }) => comoResultado(await corregirCrossfit(archivo, id, sesion)),
  );

  servidor.registerTool(
    'borrar_crossfit',
    {
      description:
        'Borra un workout de CrossFit. Queda un respaldo. Pide permiso explícito al usuario antes de usarla.',
      inputSchema: z.object({ id: z.string() }),
      annotations: destructiva,
    },
    async ({ id }) => comoResultado(await borrarSesion(archivo, id)),
  );
}
