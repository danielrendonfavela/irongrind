import type { UnidadCantidad } from './crossfit';
import { claveEjercicio } from './historial';

/** Qué se anota de un ejercicio: de eso dependen las unidades que tiene sentido ofrecer. */
export type TipoEjercicio = 'reps' | 'peso' | 'distancia' | 'distancia_peso' | 'maquina' | 'tiempo';

export interface EjercicioDeCatalogo {
  nombre: string;
  tipo: TipoEjercicio;
}

const POR_TIPO: Record<TipoEjercicio, string> = {
  reps: `Pull-up, Strict pull-up, Kipping pull-up, Jumping pull-up, Chest-to-bar pull-up, Push-up,
    Handstand push-up, Hand release push-up, Ring push-up, Sit-up, GHD sit-up, V-up, Toes-to-bar,
    Knees-to-elbows, Air squat, Pistol squat, Burpee, Burpee pull-up, Burpee bar muscle-up,
    Bar-facing burpee, Box jump, Box jump over, Box step-up, Bar muscle-up, Ring muscle-up,
    Ring dip, Dip, Ring row, Wall walk, Double-under, Single-under, Rope climb, Back extension,
    Mountain climber, Jumping jack`,
  peso: `Deadlift, Romanian deadlift, Sumo deadlift high pull, Back squat, Front squat,
    Overhead squat, Goblet squat, Thruster, Clean, Power clean, Hang clean, Hang power clean,
    Squat clean, Clean and jerk, Snatch, Power snatch, Hang snatch, Squat snatch,
    Dumbbell snatch, Push press, Push jerk, Split jerk, Strict press, Shoulder to overhead,
    Bench press, Dumbbell bench press, Dumbbell row, Bent over row, Kettlebell swing, Wall ball,
    Hip thrust, Curl, Leg press, Leg extension, Leg curl, Calf raise, Hack squat,
    Bulgarian split squat, Glute bridge, Good morning, Lat pulldown, Seated cable row, T-bar row,
    Face pull, Pallof press, Triceps pushdown, Triceps extension, Skull crusher, Barbell curl,
    Hammer curl, Preacher curl, Incline bench press, Incline dumbbell press,
    Dumbbell shoulder press, Dumbbell Romanian deadlift, Machine chest press, Chest fly,
    Cable crossover, Lateral raise, Front raise, Rear delt fly, Shrug`,
  distancia: 'Run, Swim, Handstand walk, Walking lunge',
  distancia_peso: 'Kettlebell lunge, Dumbbell lunge, Farmer carry, Sled push, Sled pull',
  maquina: 'Row, Assault bike, Bike erg, Ski erg',
  tiempo: 'Plank, Hollow hold, L-sit, Dead hang, Rest',
};

/** Los nombres que comparten la app y la IA, en inglés como se dicen en el box. */
export const CATALOGO: readonly EjercicioDeCatalogo[] = Object.entries(POR_TIPO).flatMap(
  ([tipo, nombres]) =>
    nombres.split(',').map((nombre) => ({ nombre: nombre.trim(), tipo: tipo as TipoEjercicio })),
);

const POR_CLAVE = new Map(CATALOGO.map((e) => [claveEjercicio(e.nombre), e.nombre]));

/**
 * El nombre como está en el catálogo, aunque venga en plural o con otras mayúsculas
 * ("pull ups" → "Pull-up"). Uno que no está se deja como llegó.
 */
export function nombreDeCatalogo(nombre: string): string {
  const clave = claveEjercicio(nombre);
  for (const candidata of [clave, clave.replace(/s$/, ''), clave.replace(/es$/, '')]) {
    const encontrado = POR_CLAVE.get(candidata);
    if (encontrado) return encontrado;
  }
  return nombre;
}

const MEDIDAS: Record<TipoEjercicio, UnidadCantidad[]> = {
  reps: ['reps'],
  peso: ['reps'],
  distancia: ['m', 'km', 'mi', 'ft', 'yd'],
  distancia_peso: ['ft', 'm', 'yd'],
  maquina: ['cal', 'm', 'km', 'mi'],
  tiempo: ['seg', 'min'],
};

/** En qué se puede contar un ejercicio y si lleva peso. Uno que no está se cuenta en reps. */
export function comoSeAnota(nombre: string): { medidas: UnidadCantidad[]; conPeso: boolean } {
  const conocido = nombreDeCatalogo(nombre);
  const tipo = CATALOGO.find((e) => e.nombre === conocido)?.tipo ?? 'reps';
  return { medidas: MEDIDAS[tipo], conPeso: tipo === 'peso' || tipo === 'distancia_peso' };
}

/** Los del catálogo que contienen lo escrito; primero los que empiezan así. */
export function buscarEnCatalogo(texto: string, cuantos = 6): string[] {
  const clave = claveEjercicio(texto);
  if (!clave) return [];
  const posicion = (nombre: string) => claveEjercicio(nombre).indexOf(clave);
  return CATALOGO.map((e) => e.nombre)
    .filter((nombre) => posicion(nombre) >= 0)
    .sort((a, b) => posicion(a) - posicion(b) || a.localeCompare(b))
    .slice(0, cuantos);
}
