import type { EjercicioPlan, Sesion } from './sesion';
import { convertirPeso, type Unidad } from './unidades';

export interface Estadisticas {
  /** Series efectivas (sin aproximación) de ejercicios no omitidos. */
  totales: number;
  hechas: number;
  /** Peso × reps de las series efectivas hechas, contando ambas manos o lados. Los ejercicios
   * medidos en segundos o metros no suman: peso × tiempo no es volumen. */
  volumen: number;
}

/** 0 si la serie se mide en segundos o metros: peso × tiempo no es volumen. */
function multiplicadorVolumen({ medida, porMano, porLado }: EjercicioPlan): number {
  if (medida !== 'reps') return 0;
  return (porMano ? 2 : 1) * (porLado ? 2 : 1);
}

export function calcularEstadisticas(sesion: Sesion, unidad: Unidad): Estadisticas {
  let totales = 0;
  let hechas = 0;
  let volumen = 0;
  for (const ejercicio of sesion.plan.ejercicios) {
    const registro = sesion.registro.ejercicios[ejercicio.id];
    if (!registro || registro.omitido) continue;
    const multiplicador = multiplicadorVolumen(ejercicio);
    for (const serie of registro.series.filter((s) => !s.aproximacion)) {
      totales++;
      if (!serie.hecha) continue;
      hechas++;
      if (serie.peso && serie.cantidad) {
        volumen += convertirPeso(serie.peso, serie.unidad, unidad) * serie.cantidad * multiplicador;
      }
    }
  }
  return { totales, hechas, volumen: Math.round(volumen) };
}
