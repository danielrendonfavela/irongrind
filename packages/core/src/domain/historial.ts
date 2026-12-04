import { estadoDeSesion, nombreEnUso, type Medida, type Rir, type Sesion } from './sesion';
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

/** Fecha y hora de inicio, si la hay, para ordenar varias sesiones del mismo día. */
function momento(s: Sesion): string {
  return `${s.plan.fecha} ${s.registro.inicio ?? ''}`;
}

/** Del mismo día solo cuentan las que empezaron antes; si la actual no ha empezado, todas. */
function esAnterior(s: Sesion, actual: Sesion): boolean {
  if (s.plan.fecha !== actual.plan.fecha) return s.plan.fecha < actual.plan.fecha;
  if (!actual.registro.inicio) return true;
  return s.registro.inicio !== undefined && s.registro.inicio < actual.registro.inicio;
}

export interface SerieAnterior {
  peso: number | null;
  unidad: Unidad;
  cantidad: number | null;
  rir: Rir | null;
}

export interface UltimaVez {
  fecha: string;
  medida: Medida;
  series: SerieAnterior[];
}

/**
 * Las series efectivas hechas la última vez que se hizo `nombre`, en una sesión anterior a
 * `actual` (por fecha). `null` si nunca se ha hecho.
 */
export function ultimaVez(sesiones: Sesion[], actual: Sesion, nombre: string): UltimaVez | null {
  const clave = claveEjercicio(nombre);
  const anteriores = sesiones
    .filter((s) => s.id !== actual.id && esAnterior(s, actual))
    .sort((a, b) => momento(b).localeCompare(momento(a)));

  for (const sesion of anteriores) {
    for (const ejercicio of sesion.plan.ejercicios) {
      const registro = sesion.registro.ejercicios[ejercicio.id];
      if (!registro || claveEjercicio(nombreEnUso(ejercicio, registro)) !== clave) continue;
      const hechas = registro.series.filter((s) => s.hecha && !s.aproximacion);
      if (hechas.length === 0) continue;
      return {
        fecha: sesion.plan.fecha,
        medida: ejercicio.medida,
        series: hechas.map(({ peso, unidad, cantidad, rir }) => ({ peso, unidad, cantidad, rir })),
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
