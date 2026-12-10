import { z } from 'zod';
import { es } from 'zod/locales';
import type {
  EjercicioPlan,
  PlanSesion,
  RegistroEjercicio,
  RegistroSesion,
  SeriePlan,
  SerieRegistrada,
  Sesion,
} from '../domain/sesion';

// Los errores los lee una persona (o su IA): en español.
z.config(es());

/** Versión de la forma de los documentos guardados. Ver el skill db-migrations. */
export const VERSION_ESQUEMA_SESION = 2;

export const unidad = z.enum(['lb', 'kg']);
const medida = z.enum(['reps', 'segundos', 'metros']);
const rir = z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3), z.literal(4)]);
export const textoOpcional = z.string().trim().min(1).exactOptional();
const fechaIso = z.iso.datetime();

export const fecha = z.iso.date({ error: 'La fecha debe tener el formato AAAA-MM-DD' });

const seriePlan = z.object({
  aproximacion: z.boolean(),
  /** 0 para peso corporal; `null` cuando la carga la elige el usuario en la máquina. */
  peso: z.number().nonnegative().nullable(),
  cantidad: z.number().int().positive(),
}) satisfies z.ZodType<SeriePlan>;

const ejercicioPlan = z.object({
  id: z.string().trim().min(1),
  bloque: z.string().trim().min(1),
  nombre: z.string().trim().min(1),
  patron: textoOpcional,
  alternativa: textoOpcional,
  indicaciones: textoOpcional,
  medida: medida.default('reps'),
  unidad,
  porMano: z.boolean(),
  porLado: z.boolean(),
  descansoSeg: z.number().int().positive(),
  rirObjetivo: textoOpcional,
  tempo: textoOpcional,
  cargaTexto: textoOpcional,
  series: z
    .array(seriePlan)
    .refine((s) => s.some((x) => !x.aproximacion), 'Necesita al menos una serie efectiva'),
}) satisfies z.ZodType<EjercicioPlan>;

/** Lo que una IA envía para crear una sesión (importar JSON o servidor MCP). */
export const planSesionSchema = z.object({
  fecha,
  titulo: z.string().trim().min(1),
  objetivo: textoOpcional,
  duracionEstimadaMin: z.number().int().positive().exactOptional(),
  calentamiento: z.array(z.string().trim().min(1)),
  ejercicios: z
    .array(ejercicioPlan)
    .min(1)
    .refine((e) => new Set(e.map((x) => x.id)).size === e.length, 'Los id de ejercicio se repiten'),
  cierre: z.array(z.string().trim().min(1)),
}) satisfies z.ZodType<PlanSesion>;

const serieRegistrada = z.object({
  aproximacion: z.boolean(),
  extra: z.boolean(),
  peso: z.number().nonnegative().nullable(),
  unidad,
  cantidad: z.number().int().nonnegative().nullable(),
  rir: rir.nullable(),
  hecha: z.boolean(),
  hora: fechaIso.exactOptional(),
}) satisfies z.ZodType<SerieRegistrada>;

const registroEjercicio = z.object({
  usaAlternativa: z.boolean(),
  omitido: z.boolean(),
  nota: z.string(),
  series: z.array(serieRegistrada).min(1),
}) satisfies z.ZodType<RegistroEjercicio>;

const registroSesion = z.object({
  inicio: fechaIso.exactOptional(),
  fin: fechaIso.exactOptional(),
  pausadoSeg: z.number().int().nonnegative().exactOptional(),
  pausadoDesde: fechaIso.exactOptional(),
  calentamiento: z.array(z.boolean()),
  cierre: z.array(z.boolean()),
  ejercicios: z.record(z.string(), registroEjercicio),
  rpe: z.number().int().min(1).max(10).exactOptional(),
  energia: z.enum(['Baja', 'Normal', 'Alta']).exactOptional(),
  molestias: z.string(),
  notas: z.string(),
}) satisfies z.ZodType<RegistroSesion>;

export const sesionSchema = z
  .object({ id: z.string().min(1), plan: planSesionSchema, registro: registroSesion })
  .refine(
    (s) => s.plan.ejercicios.every((e) => e.id in s.registro.ejercicios),
    'El registro no cubre todos los ejercicios del plan',
  ) satisfies z.ZodType<Sesion>;

export type ResultadoValidacion<T> = { ok: true; valor: T } | { ok: false; errores: string[] };

/** Errores en español con la ruta del campo, legibles para una persona o una IA. */
export function validar<T>(esquema: z.ZodType<T>, datos: unknown): ResultadoValidacion<T> {
  const resultado = esquema.safeParse(datos);
  if (resultado.success) return { ok: true, valor: resultado.data };
  return {
    ok: false,
    errores: resultado.error.issues.map((i) => `${i.path.join('.') || '(raíz)'}: ${i.message}`),
  };
}
