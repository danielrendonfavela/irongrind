import { z } from 'zod';
import type {
  Bloque,
  EjercicioCrossfit,
  Movimiento,
  Resultado,
  SesionCrossfit,
} from '../domain/crossfit';
import { fecha, textoOpcional, unidad, validar, type ResultadoValidacion } from './sesion';

/** Versión de la forma de los documentos de CrossFit. Ver el skill db-migrations. */
const VERSION_ESQUEMA_CROSSFIT = 3;

const entero = z.number().int().positive();
const enteroOpcional = entero.exactOptional();

const movimiento = z.object({
  nombre: z.string().trim().min(1),
  cantidad: z.array(z.number().positive()).min(1).exactOptional(),
  medida: z.enum(['reps', 'm', 'km', 'mi', 'ft', 'yd', 'cal', 'seg', 'min']).default('reps'),
  peso: z.array(z.number().positive()).min(1).exactOptional(),
  unidadPeso: unidad.default('lb'),
  nota: textoOpcional,
}) satisfies z.ZodType<Movimiento>;

const ejercicio = movimiento.extend({
  ronda: enteroOpcional,
  escalado: z.array(movimiento).min(1).exactOptional(),
}) satisfies z.ZodType<EjercicioCrossfit>;

const resultado = z.object({
  tiempoSeg: enteroOpcional,
  tiemposPorSetSeg: z.array(entero).min(1).exactOptional(),
  rondas: z.number().int().nonnegative().exactOptional(),
  reps: z.number().int().nonnegative().exactOptional(),
  repsPorRonda: z.array(z.number().int().nonnegative()).min(1).exactOptional(),
  mejorPeso: z
    .object({ peso: z.number().positive(), unidad, reps: enteroOpcional })
    .exactOptional(),
  texto: textoOpcional,
  aproximado: z.boolean().exactOptional(),
  llegoHasta: textoOpcional,
  pasadoDelCap: z.boolean().exactOptional(),
}) satisfies z.ZodType<Resultado>;

const bloque = z.object({
  formato: z.enum(['for_time', 'amrap', 'emom', 'tabata', 'intervalos', 'fuerza', 'otro']),
  timeCapSeg: enteroOpcional,
  rondas: enteroOpcional,
  esquema: z.array(entero).min(1).exactOptional(),
  duracionSeg: enteroOpcional,
  cadaSeg: enteroOpcional,
  trabajoSeg: enteroOpcional,
  descansoSeg: enteroOpcional,
  descansoDespuesSeg: enteroOpcional,
  descripcion: textoOpcional,
  buyIn: z.array(ejercicio).default([]),
  ejercicios: z.array(ejercicio).min(1),
  buyOut: z.array(ejercicio).default([]),
  resultado: resultado.exactOptional(),
}) satisfies z.ZodType<Bloque>;

const bloqueCoherente = bloque.refine(
  ({ ejercicios, rondas }) => ejercicios.every((e) => !e.ronda || e.ronda <= (rondas ?? 0)),
  { error: 'Si un ejercicio va en una ronda, "rondas" debe decir cuántas hay', path: ['rondas'] },
);

/** Lo que una IA envía para registrar un workout. */
export const crossfitSchema = z.object({
  fecha,
  nombre: textoOpcional,
  personas: entero.default(1),
  duracionMin: enteroOpcional,
  notas: textoOpcional,
  bloques: z.array(bloqueCoherente).min(1),
}) satisfies z.ZodType<Omit<SesionCrossfit, 'id'>>;

/** Forma de un workout guardado. El id es el del documento, no un campo. */
export type DocumentoCrossfit = Omit<SesionCrossfit, 'id'> & { schemaVersion: number };

export function documentoDeCrossfit(sesion: Omit<SesionCrossfit, 'id'> & { id?: string }) {
  const { id: _id, ...datos } = sesion;
  return { schemaVersion: VERSION_ESQUEMA_CROSSFIT, ...datos } satisfies DocumentoCrossfit;
}

/**
 * v2 (rondas con ejercicios distintos) y v3 (rest entre bloques) solo agregaron campos opcionales:
 * un documento anterior se lee tal cual y queda en la versión actual la siguiente vez que se guarda.
 */
export function crossfitDesdeDocumento(
  id: string,
  datos: unknown,
): ResultadoValidacion<SesionCrossfit> {
  const version = (datos as { schemaVersion?: unknown } | null | undefined)?.schemaVersion;
  if (version !== 1 && version !== 2 && version !== VERSION_ESQUEMA_CROSSFIT) {
    return { ok: false, errores: [`schemaVersion: versión no soportada (${String(version)})`] };
  }
  const leido = validar(crossfitSchema, datos);
  return leido.ok ? { ok: true, valor: { id, ...leido.valor } } : leido;
}
