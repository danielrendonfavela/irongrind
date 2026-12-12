import {
  ajustarSesion,
  borrarSesion,
  corregirRegistro,
  crearRutina,
  editarRutina,
  planSesionSchema,
  restaurarRespaldo,
  type ArchivoSesiones,
  type ArchivosDeUsuario,
} from '@irongrind/core';
import type { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';
import { comoResultado } from './respuesta';

/** El cliente pide aprobación para las herramientas marcadas así. */
const destructiva = { readOnlyHint: false, destructiveHint: true };
const segura = { readOnlyHint: false, destructiveHint: false };

const PEDIR_PERMISO = 'Pide permiso explícito al usuario antes de usarla.';

export function registrarRutinas(servidor: McpServer, archivo: ArchivoSesiones): void {
  servidor.registerTool(
    'crear_rutina',
    {
      description: 'Crea una sesión planeada. El usuario la verá en su app.',
      inputSchema: z.object({ plan: planSesionSchema }),
      annotations: segura,
    },
    async ({ plan }) => comoResultado(await crearRutina(archivo, plan)),
  );

  servidor.registerTool(
    'editar_rutina',
    {
      description: 'Reemplaza el plan de una sesión en la que el usuario aún no ha anotado nada.',
      inputSchema: z.object({ id: z.string(), plan: planSesionSchema }),
      annotations: segura,
    },
    async ({ id, plan }) => comoResultado(await editarRutina(archivo, id, plan)),
  );
}

export function registrarAjuste(servidor: McpServer, archivo: ArchivoSesiones): void {
  servidor.registerTool(
    'ajustar_sesion_anotada',
    {
      description:
        'Cambia el plan de una sesión en la que el usuario ya anotó algo (por ejemplo, a media ' +
        'rutina). Conserva lo hecho en los ejercicios que sigan con el mismo nombre. Lo anotado ' +
        'en un ejercicio que quites o sustituyas se pierde: dilo antes. ' +
        PEDIR_PERMISO,
      inputSchema: z.object({ id: z.string(), plan: planSesionSchema }),
      annotations: destructiva,
    },
    async ({ id, plan }) => comoResultado(await ajustarSesion(archivo, id, plan)),
  );
}

export function registrarCambiosConPermiso(
  servidor: McpServer,
  { sesiones: archivo, crossfit, marcas }: ArchivosDeUsuario,
): void {
  servidor.registerTool(
    'corregir_registro',
    {
      description:
        'Cambia lo que el usuario registró en una sesión. Envía el registro completo ya corregido ' +
        `(obtenlo con ver_sesion). ${PEDIR_PERMISO}`,
      inputSchema: z.object({ id: z.string(), registro: z.record(z.string(), z.unknown()) }),
      annotations: destructiva,
    },
    async ({ id, registro }) => comoResultado(await corregirRegistro(archivo, id, registro)),
  );

  servidor.registerTool(
    'borrar_sesion',
    {
      description: `Borra una sesión. Queda un respaldo. ${PEDIR_PERMISO}`,
      inputSchema: z.object({ id: z.string() }),
      annotations: destructiva,
    },
    async ({ id }) => comoResultado(await borrarSesion(archivo, id)),
  );

  servidor.registerTool(
    'restaurar_respaldo',
    {
      description: `Devuelve una sesión o un PR a como estaba en un respaldo. ${PEDIR_PERMISO}`,
      inputSchema: z.object({ respaldoId: z.string() }),
      annotations: destructiva,
    },
    async ({ respaldoId }) => {
      const enCrossfit = (await crossfit.respaldos()).some((r) => r.id === respaldoId);
      const enPrs = (await marcas.respaldos()).some((r) => r.id === respaldoId);
      if (enCrossfit) return comoResultado(await restaurarRespaldo(crossfit, respaldoId));
      if (enPrs) return comoResultado(await restaurarRespaldo(marcas, respaldoId));
      return comoResultado(await restaurarRespaldo(archivo, respaldoId));
    },
  );
}
