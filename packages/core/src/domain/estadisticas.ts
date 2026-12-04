import type { Sesion } from './sesion';
import { convertirPeso, type Unidad } from './unidades';

export interface Estadisticas {
  /** Series efectivas (sin aproximación) de ejercicios no omitidos. */
  totales: number;
  hechas: number;
  /** Peso × reps de las series efectivas hechas, contando ambas manos o lados. */
  volumen: number;
}

export function calcularEstadisticas(sesion: Sesion, unidad: Unidad): Estadisticas {
  let totales = 0;
  let hechas = 0;
  let volumen = 0;
  for (const ejercicio of sesion.plan.ejercicios) {
    const registro = sesion.registro.ejercicios[ejercicio.id];
    if (!registro || registro.omitido) continue;
    const multiplicador = (ejercicio.porMano ? 2 : 1) * (ejercicio.porLado ? 2 : 1);
    for (const serie of registro.series.filter((s) => !s.aproximacion)) {
      totales++;
      if (!serie.hecha) continue;
      hechas++;
      if (serie.peso && serie.reps) {
        volumen += convertirPeso(serie.peso, serie.unidad, unidad) * serie.reps * multiplicador;
      }
    }
  }
  return { totales, hechas, volumen: Math.round(volumen) };
}
