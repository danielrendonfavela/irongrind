import type { Unidad } from './unidades';

/** Repeticiones en reserva al terminar la serie. 4 significa "4 o más". */
export type Rir = 0 | 1 | 2 | 3 | 4;

/** En qué se cuenta una serie: un carry o una plancha no se miden en repeticiones. */
export type Medida = 'reps' | 'segundos' | 'metros';

export type Energia = 'Baja' | 'Normal' | 'Alta';

export type EstadoSesion = 'planeada' | 'en_curso' | 'completada';

/** Lo que la IA prescribe para una serie. */
export interface SeriePlan {
  /** Serie de aproximación: calienta el patrón, no cuenta en series ni volumen. */
  aproximacion: boolean;
  /** `null` cuando la carga depende de la máquina y la elige el usuario. */
  peso: number | null;
  /** Repeticiones, segundos o metros, según la medida del ejercicio. */
  cantidad: number;
}

export interface EjercicioPlan {
  id: string;
  /** Letra de orden en la sesión: A, B, C… */
  bloque: string;
  nombre: string;
  patron?: string;
  /** Ejercicio sustituto si el equipo está ocupado. */
  alternativa?: string;
  indicaciones?: string;
  medida: Medida;
  unidad: Unidad;
  /** El peso es de cada mancuerna: el volumen cuenta las dos manos. */
  porMano: boolean;
  /** La cantidad es por lado: el volumen cuenta los dos lados. */
  porLado: boolean;
  descansoSeg: number;
  /** Texto libre porque la IA a veces da rangos ("2–3"). */
  rirObjetivo?: string;
  tempo?: string;
  /** Indicación de carga en texto ("40–50 lb por mano"). */
  cargaTexto?: string;
  series: SeriePlan[];
}

export interface PlanSesion {
  fecha: string;
  titulo: string;
  objetivo?: string;
  duracionEstimadaMin?: number;
  calentamiento: string[];
  ejercicios: EjercicioPlan[];
  cierre: string[];
}

/** Lo que el usuario anota en el gym. El peso se guarda en la unidad en que lo escribió. */
export interface SerieRegistrada {
  aproximacion: boolean;
  /** Agregada por el usuario, fuera del plan. */
  extra: boolean;
  peso: number | null;
  unidad: Unidad;
  cantidad: number | null;
  rir: Rir | null;
  hecha: boolean;
  /** Momento en que se marcó como hecha (ISO 8601). */
  hora?: string;
}

export interface RegistroEjercicio {
  usaAlternativa: boolean;
  omitido: boolean;
  nota: string;
  series: SerieRegistrada[];
}

export interface RegistroSesion {
  inicio?: string;
  fin?: string;
  /** Segundos que la sesión estuvo en pausa, sin contar la pausa de ahora. */
  pausadoSeg?: number;
  /** Desde cuándo está en pausa (ISO 8601). Ausente si el tiempo corre. */
  pausadoDesde?: string;
  calentamiento: boolean[];
  cierre: boolean[];
  ejercicios: Record<string, RegistroEjercicio>;
  rpe?: number;
  energia?: Energia;
  molestias: string;
  notas: string;
}

export interface Sesion {
  id: string;
  plan: PlanSesion;
  registro: RegistroSesion;
}

export function estadoDeSesion(registro: RegistroSesion): EstadoSesion {
  if (registro.fin) return 'completada';
  if (registro.inicio) return 'en_curso';
  const algunaHecha = Object.values(registro.ejercicios).some((e) => e.series.some((s) => s.hecha));
  return algunaHecha ? 'en_curso' : 'planeada';
}

export function nombreEnUso(ejercicio: EjercicioPlan, registro: RegistroEjercicio): string {
  return registro.usaAlternativa && ejercicio.alternativa
    ? ejercicio.alternativa
    : ejercicio.nombre;
}
