import { comoSeAnota } from './catalogo';
import type { Medida, Rir } from './sesion';
import type { Unidad } from './unidades';

/* Una rutina de gym mientras se arma a mano, antes de ser un plan. */

export interface SerieBorrador {
  aproximacion: boolean;
  /** Se guarda en la unidad en que se escribió: cambiar de lb a kg y regresar no la mueve. */
  peso: number | null;
  unidad: Unidad;
  cantidad: number | null;
  rir: Rir | null;
}

export interface EjercicioBorrador {
  nombre: string;
  /** En qué se está viendo y capturando el peso. */
  unidad: Unidad;
  descansoSeg: number;
  series: SerieBorrador[];
}

export interface RutinaBorrador {
  fecha: string;
  titulo: string;
  ejercicios: EjercicioBorrador[];
}

const DESCANSO_USUAL = 90;
const REPS_DE_APROXIMACION = 8;

export function ejercicioBorrador(unidad: Unidad = 'lb'): EjercicioBorrador {
  return {
    nombre: '',
    unidad,
    descansoSeg: DESCANSO_USUAL,
    series: [{ aproximacion: false, peso: null, unidad, cantidad: null, rir: null }],
  };
}

/** La nueva copia la carga de la última efectiva: casi siempre se repite. */
export function conOtraSerie(ejercicio: EjercicioBorrador): EjercicioBorrador {
  const ultima = ejercicio.series.findLast((s) => !s.aproximacion);
  if (!ultima) return ejercicio;
  return { ...ejercicio, series: [...ejercicio.series, { ...ultima, rir: null }] };
}

/** Las de aproximación van antes de las efectivas. */
export function conAproximacion(ejercicio: EjercicioBorrador): EjercicioBorrador {
  const primera = ejercicio.series.findIndex((s) => !s.aproximacion);
  const donde = primera < 0 ? ejercicio.series.length : primera;
  const nueva: SerieBorrador = {
    aproximacion: true,
    peso: null,
    unidad: ejercicio.unidad,
    cantidad: REPS_DE_APROXIMACION,
    rir: null,
  };
  return { ...ejercicio, series: ejercicio.series.toSpliced(donde, 0, nueva) };
}

/** Siempre queda al menos una serie efectiva. */
export function sePuedeQuitar(ejercicio: EjercicioBorrador, indice: number): boolean {
  const serie = ejercicio.series[indice];
  if (!serie) return false;
  return serie.aproximacion || ejercicio.series.filter((s) => !s.aproximacion).length > 1;
}

export function sinSerie(ejercicio: EjercicioBorrador, indice: number): EjercicioBorrador {
  if (!sePuedeQuitar(ejercicio, indice)) return ejercicio;
  return { ...ejercicio, series: ejercicio.series.filter((_, i) => i !== indice) };
}

/** Una plancha se cuenta en segundos y un carry en metros; lo demás en reps. */
export function medidaDe(nombre: string): Medida {
  const { medidas } = comoSeAnota(nombre);
  if (medidas.includes('seg')) return 'segundos';
  return medidas.includes('m') ? 'metros' : 'reps';
}
