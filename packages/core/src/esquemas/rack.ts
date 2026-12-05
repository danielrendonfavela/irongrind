import { z } from 'zod';
import { crearRegistro } from '../domain/registro';
import type {
  EjercicioPlan,
  PlanSesion,
  RegistroEjercicio,
  RegistroSesion,
  Rir,
  SerieRegistrada,
  Sesion,
} from '../domain/sesion';
import type { Unidad } from '../domain/unidades';
import { sesionSchema } from './sesion';

/*
 * Convierte los documentos de Rack (el artefacto original de claude.ai) al modelo actual. Rack
 * guardaba números como texto o número indistintamente, y "" para vacío; aquí se normaliza todo.
 */

const numeroOVacio = z
  .union([z.number(), z.string(), z.null()])
  .optional()
  .transform((v) => {
    if (v === null || v === undefined || v === '') return null;
    const n = typeof v === 'number' ? v : Number(v.replace(',', '.'));
    return Number.isFinite(n) ? n : null;
  });

/** Rack mostraba las reps del plan como texto ("8–10", "30 s"): como él, se toma el primer entero. */
const repsOVacio = z
  .union([z.number(), z.string(), z.null()])
  .optional()
  .transform((v) => {
    if (typeof v === 'number') return Math.round(v);
    const entero = v?.match(/\d+/)?.[0];
    return entero === undefined ? null : Number(entero);
  });

const texto = z
  .union([z.string(), z.number()])
  .optional()
  .transform((v) => (v === undefined || v === '' ? undefined : String(v)));

const rackSerie = z.object({
  aprox: z.boolean().optional(),
  peso: numeroOVacio,
  reps: repsOVacio,
});

const rackEjercicio = z.object({
  id: z.string(),
  bloque: z.string().default(''),
  nombre: z.string(),
  patron: texto,
  alternativa: texto,
  indicaciones: texto,
  unidad: z.enum(['lb', 'kg']).default('lb'),
  por_mano: z.boolean().default(false),
  por_lado: z.boolean().default(false),
  descanso_s: z.number().default(60),
  rir_obj: texto,
  tempo: texto,
  peso_txt: texto,
  series: z.array(rackSerie),
});

const rackSet = z.object({
  aprox: z.boolean().optional(),
  extra: z.boolean().optional(),
  peso: numeroOVacio,
  reps: repsOVacio,
  rir: texto,
  hecho: z.boolean().default(false),
  hora: z.string().optional(),
});

const rackRegistroEjercicio = z.object({
  alternativa: z.boolean().default(false),
  omitido: z.boolean().default(false),
  nota: z.string().default(''),
  sets: z.array(rackSet),
});

const rackRegistro = z.object({
  inicio: z.string().nullish(),
  fin: z.string().nullish(),
  calentamiento: z.array(z.boolean()).optional(),
  final: z.array(z.boolean()).optional(),
  ejercicios: z.record(z.string(), rackRegistroEjercicio).default({}),
  rpe_sesion: z.number().optional(),
  energia: z.enum(['Baja', 'Normal', 'Alta']).optional(),
  molestias: z.string().default(''),
  notas: z.string().default(''),
});

const rackSesion = z.object({
  fecha: z.string(),
  titulo: z.string().default('Sesión de gym'),
  objetivo: texto,
  duracion_est_min: z.number().optional(),
  calentamiento: z.array(z.string()).default([]),
  final: z.array(z.string()).default([]),
  ejercicios: z.array(rackEjercicio),
  registro: rackRegistro.optional(),
});

/** Agrega `clave: valor` solo si el valor existe (los opcionales no aceptan `undefined`). */
function opcional<K extends string, V>(clave: K, valor: V | null | undefined) {
  return (valor === undefined || valor === null ? {} : { [clave]: valor }) as Partial<Record<K, V>>;
}

function aRir(valor: string | undefined): Rir | null {
  if (valor === undefined) return null;
  const n = Number.parseInt(valor, 10);
  return n >= 0 && n <= 4 ? (n as Rir) : null;
}

function aEjercicio(e: z.infer<typeof rackEjercicio>): EjercicioPlan {
  return {
    id: e.id,
    bloque: e.bloque,
    nombre: e.nombre,
    ...opcional('patron', e.patron),
    ...opcional('alternativa', e.alternativa),
    ...opcional('indicaciones', e.indicaciones),
    medida: 'reps',
    unidad: e.unidad,
    porMano: e.por_mano,
    porLado: e.por_lado,
    descansoSeg: e.descanso_s,
    ...opcional('rirObjetivo', e.rir_obj),
    ...opcional('tempo', e.tempo),
    ...opcional('cargaTexto', e.peso_txt),
    series: e.series.map((s, i) => {
      if (s.reps === null) {
        throw new Error(`Ejercicio "${e.id}", serie ${String(i + 1)}: no se entienden las reps`);
      }
      return { aproximacion: s.aprox ?? false, peso: s.peso, cantidad: s.reps };
    }),
  };
}

/** En Rack el peso registrado siempre quedaba en la unidad del plan, aunque se capturara en otra. */
function aSerie(s: z.infer<typeof rackSet>, unidad: Unidad): SerieRegistrada {
  return {
    aproximacion: s.aprox ?? false,
    extra: s.extra ?? false,
    peso: s.peso,
    unidad,
    cantidad: s.reps,
    rir: aRir(s.rir),
    hecha: s.hecho,
    ...opcional('hora', s.hora),
  };
}

function aRegistro(plan: PlanSesion, r: z.infer<typeof rackRegistro> | undefined): RegistroSesion {
  const base = crearRegistro(plan);
  if (!r) return base;
  const ejercicios: Record<string, RegistroEjercicio> = { ...base.ejercicios };
  for (const e of plan.ejercicios) {
    const viejo = r.ejercicios[e.id];
    if (!viejo || viejo.sets.length === 0) continue;
    ejercicios[e.id] = {
      usaAlternativa: viejo.alternativa,
      omitido: viejo.omitido,
      nota: viejo.nota,
      series: viejo.sets.map((s) => aSerie(s, e.unidad)),
    };
  }
  return {
    ...opcional('inicio', r.inicio),
    ...opcional('fin', r.fin),
    calentamiento: r.calentamiento ?? base.calentamiento,
    cierre: r.final ?? base.cierre,
    ejercicios,
    ...opcional('rpe', r.rpe_sesion),
    ...opcional('energia', r.energia),
    molestias: r.molestias,
    notas: r.notas,
  };
}

/** Lanza un error si el documento de Rack no se puede convertir a una sesión válida. */
export function sesionDesdeRack(id: string, documento: unknown): Sesion {
  const rack = rackSesion.parse(documento);
  const plan: PlanSesion = {
    fecha: rack.fecha,
    titulo: rack.titulo,
    ...opcional('objetivo', rack.objetivo),
    ...opcional('duracionEstimadaMin', rack.duracion_est_min),
    calentamiento: rack.calentamiento,
    ejercicios: rack.ejercicios.map(aEjercicio),
    cierre: rack.final,
  };
  return sesionSchema.parse({ id, plan, registro: aRegistro(plan, rack.registro) });
}
