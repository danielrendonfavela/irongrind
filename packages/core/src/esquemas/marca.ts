import { z } from 'zod';
import type { MarcaAMano } from '../domain/records';
import { fecha, unidad, validar, type ResultadoValidacion } from './sesion';

/** Versión de la forma de los documentos de marcas. Ver el skill db-migrations. */
const VERSION_ESQUEMA_MARCA = 1;

/** Una marca como la escribe la app o la IA, sin el id. */
export const marcaSchema = z.object({
  nombre: z.string().trim().min(1),
  fecha,
  peso: z.number().positive(),
  unidad,
  reps: z.number().int().positive(),
}) satisfies z.ZodType<Omit<MarcaAMano, 'id'>>;

/** Forma de una marca guardada. El id es el del documento, no un campo. */
export function documentoDeMarca(marca: Omit<MarcaAMano, 'id'>) {
  return { schemaVersion: VERSION_ESQUEMA_MARCA, ...marca };
}

export function marcaDesdeDocumento(id: string, datos: unknown): ResultadoValidacion<MarcaAMano> {
  const version = (datos as { schemaVersion?: unknown } | null | undefined)?.schemaVersion;
  if (version !== VERSION_ESQUEMA_MARCA) {
    return { ok: false, errores: [`schemaVersion: versión no soportada (${String(version)})`] };
  }
  const leido = validar(marcaSchema, datos);
  return leido.ok ? { ok: true, valor: { id, ...leido.valor } } : leido;
}
