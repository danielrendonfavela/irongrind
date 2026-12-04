import { estadoDeSesion, nombreEnUso, type Rir, type Sesion } from './sesion';
import type { Unidad } from './unidades';

/**
 * Identidad de un ejercicio a través de las sesiones. La IA escribe el nombre cada vez, así que
 * se ignoran mayúsculas, acentos y signos: "Jalón al pecho" y "jalon al pecho" son el mismo.
 */
export function claveEjercicio(nombre: string): string {
  return nombre
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export interface SerieAnterior {
  peso: number | null;
  unidad: Unidad;
  reps: number | null;
  rir: Rir | null;
}

export interface UltimaVez {
  fecha: string;
  series: SerieAnterior[];
}

/**
 * Las series efectivas hechas la última vez que se hizo `nombre`, en una sesión anterior a
 * `actual` (por fecha). `null` si nunca se ha hecho.
 */
export function ultimaVez(sesiones: Sesion[], actual: Sesion, nombre: string): UltimaVez | null {
  const clave = claveEjercicio(nombre);
  const anteriores = sesiones
    .filter((s) => s.id !== actual.id && s.plan.fecha <= actual.plan.fecha)
    .sort((a, b) => b.plan.fecha.localeCompare(a.plan.fecha));

  for (const sesion of anteriores) {
    for (const ejercicio of sesion.plan.ejercicios) {
      const registro = sesion.registro.ejercicios[ejercicio.id];
      if (!registro || claveEjercicio(nombreEnUso(ejercicio, registro)) !== clave) continue;
      const hechas = registro.series.filter((s) => s.hecha && !s.aproximacion);
      if (hechas.length === 0) continue;
      return {
        fecha: sesion.plan.fecha,
        series: hechas.map(({ peso, unidad, reps, rir }) => ({ peso, unidad, reps, rir })),
      };
    }
  }
  return null;
}

/**
 * La sesión que conviene abrir hoy (`hoy` en formato AAAA-MM-DD), en este orden: la de hoy sin
 * terminar, la pendiente más reciente, la de hoy aunque esté terminada y, si no, la más reciente.
 */
export function sesionPorDefecto(sesiones: Sesion[], hoy: string): Sesion | null {
  const recientes = [...sesiones].sort(
    (a, b) => b.plan.fecha.localeCompare(a.plan.fecha) || b.id.localeCompare(a.id),
  );
  const pendiente = (s: Sesion) => estadoDeSesion(s.registro) !== 'completada';
  return (
    recientes.find((s) => s.plan.fecha === hoy && pendiente(s)) ??
    recientes.find((s) => s.plan.fecha <= hoy && pendiente(s)) ??
    recientes.find((s) => s.plan.fecha === hoy) ??
    recientes[0] ??
    null
  );
}
