import type { Unidad } from './unidades';

export type Formato = 'for_time' | 'amrap' | 'emom' | 'tabata' | 'intervalos' | 'fuerza' | 'otro';

/** En qué se cuenta un movimiento del box. */
export type UnidadCantidad = 'reps' | 'm' | 'km' | 'mi' | 'ft' | 'yd' | 'cal' | 'seg' | 'min';

/** Un ejercicio tal como se pide o como se hizo. */
export interface Movimiento {
  nombre: string;
  /** Un número, o uno por ronda ("12-10-8"). Sin ella, sigue el esquema del bloque. */
  cantidad?: number[];
  medida: UnidadCantidad;
  /** Un peso, o uno por serie cuando se va subiendo. */
  peso?: number[];
  unidadPeso: Unidad;
  nota?: string;
}

export interface EjercicioCrossfit extends Movimiento {
  /** La única ronda en la que va, desde 1. Ausente si va en todas. */
  ronda?: number;
  /**
   * Lo que se hizo en lugar de lo prescrito, en una o varias partes (25 estrictas y 25 con salto).
   * Ausente si se hizo tal cual.
   */
  escalado?: Movimiento[];
}

/** Todo es opcional: a veces no se vio el reloj. */
export interface Resultado {
  tiempoSeg?: number;
  tiemposPorSetSeg?: number[];
  rondas?: number;
  /** Las reps extra si hay rondas; si no, las reps totales. */
  reps?: number;
  /** Cuando cada ronda tiene su ejercicio: las reps de cada una, en orden. */
  repsPorRonda?: number[];
  /** La carga más alta que se logró, y con cuántas reps. */
  mejorPeso?: { peso: number; unidad: Unidad; reps?: number };
  texto?: string;
  aproximado?: boolean;
  /** No se terminó: hasta dónde se llegó. */
  llegoHasta?: string;
  /** Se terminó, pero después del time cap. */
  pasadoDelCap?: boolean;
}

/** Una parte de la sesión con su propio reloj. Varias hacen un mix. */
export interface Bloque {
  formato: Formato;
  timeCapSeg?: number;
  /** Rondas, sets o series. */
  rondas?: number;
  /** Reps por ronda cuando cambian: 21-15-9. */
  esquema?: number[];
  duracionSeg?: number;
  /** Cada cuánto empieza una ronda en un EMOM. */
  cadaSeg?: number;
  trabajoSeg?: number;
  descansoSeg?: number;
  /** Rest antes de pasar al siguiente bloque. */
  descansoDespuesSeg?: number;
  /** Para lo que los ajustes anteriores no alcanzan a decir. */
  descripcion?: string;
  /** Se hace una sola vez antes de las rondas, con el mismo reloj. */
  buyIn: EjercicioCrossfit[];
  ejercicios: EjercicioCrossfit[];
  /** Se hace una sola vez después de las rondas, con el mismo reloj. */
  buyOut: EjercicioCrossfit[];
  resultado?: Resultado;
}

export interface SesionCrossfit {
  id: string;
  fecha: string;
  nombre?: string;
  /** Con cuántas personas se hizo: 1 es solo, 2 en parejas. */
  personas: number;
  duracionMin?: number;
  notas?: string;
  bloques: Bloque[];
}

/** Un rest en medio del bloque se anota como un ejercicio más, en su lugar. */
export const DESCANSO = 'Rest';

export function esDescanso({ nombre }: Movimiento): boolean {
  return nombre.trim().toLowerCase() === DESCANSO.toLowerCase();
}

export function cambiaPorRonda(bloque: Bloque): boolean {
  return bloque.ejercicios.some((e) => e.ronda !== undefined);
}

/** Todo lo que se hace en esa ronda (desde 1): lo suyo y lo que va en todas, en orden. */
export function ejerciciosDeRonda(bloque: Bloque, ronda: number): EjercicioCrossfit[] {
  return bloque.ejercicios.filter((e) => (e.ronda ?? ronda) === ronda);
}

/** El total anotado manda sobre la suma: a veces se cuenta una rep que no quedó en el desglose. */
export function repsTotales({ reps, repsPorRonda }: Resultado): number | undefined {
  return reps ?? repsPorRonda?.reduce((suma, n) => suma + n, 0);
}

export function fueEscalado(bloque: Bloque): boolean {
  return [...bloque.buyIn, ...bloque.ejercicios, ...bloque.buyOut].some((e) => e.escalado);
}
