import { estadoDeSesion, nombreEnUso, type Rir, type Sesion } from './sesion';
import { convertirPeso, type Unidad } from './unidades';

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

/**
 * Las series efectivas (hechas y sin contar aproximaciones) de `nombre` en todas las sesiones
 * anteriores a `actual`. Vacío si nunca se ha hecho.
 */
export function seriesPrevias(sesiones: Sesion[], actual: Sesion, nombre: string): SerieAnterior[] {
  const clave = claveEjercicio(nombre);
  return sesiones
    .filter((s) => s.id !== actual.id && esAnterior(s, actual))
    .flatMap((sesion) => seriesHechas(sesion, clave));
}

/** Las series efectivas que sí se hicieron de un ejercicio en una sesión. */
function seriesHechas(sesion: Sesion, clave: string): SerieAnterior[] {
  return sesion.plan.ejercicios.flatMap((ejercicio) => {
    const registro = sesion.registro.ejercicios[ejercicio.id];
    if (!registro || claveEjercicio(nombreEnUso(ejercicio, registro)) !== clave) return [];
    return registro.series
      .filter((s) => s.hecha && !s.aproximacion)
      .map(({ peso, unidad, cantidad, rir }) => ({ peso, unidad, cantidad, rir }));
  });
}

export interface UltimaVez extends SerieAnterior {
  fecha: string;
}

const kilos = (s: SerieAnterior) => convertirPeso(s.peso ?? 0, s.unidad, 'kg');

/** La serie más pesada de la última sesión en que se hizo `nombre`. `null` si nunca. */
export function ultimaVez(sesiones: Sesion[], nombre: string): UltimaVez | null {
  const clave = claveEjercicio(nombre);
  const recientes = [...sesiones].sort((a, b) => b.plan.fecha.localeCompare(a.plan.fecha));
  for (const sesion of recientes) {
    const hechas = seriesHechas(sesion, clave).sort((a, b) => kilos(b) - kilos(a));
    if (hechas[0]) return { ...hechas[0], fecha: sesion.plan.fecha };
  }
  return null;
}

/** Dos pesos escritos en lb y en kg son el mismo si coinciden al redondear a una décima de kg. */
const TOLERANCIA_KG = 0.05;

function mismoPeso(a: Pick<SerieAnterior, 'peso' | 'unidad'>, b: typeof a): boolean {
  if (a.peso === null || b.peso === null) return a.peso === b.peso;
  return (
    Math.abs(convertirPeso(a.peso, a.unidad, 'kg') - convertirPeso(b.peso, b.unidad, 'kg')) <
    TOLERANCIA_KG
  );
}

/**
 * El récord de un renglón: lo más que se ha hecho con ese mismo peso, siempre que sea al menos lo
 * del renglón. `null` si no hay. El RIR no entra: cuenta lo que sí se hizo.
 */
export function maximoPrevio(
  previas: SerieAnterior[],
  renglon: Pick<SerieAnterior, 'peso' | 'unidad' | 'cantidad'>,
): number | null {
  const piso = renglon.cantidad ?? 0;
  const cantidades = previas
    .filter((previa) => mismoPeso(previa, renglon))
    .flatMap((previa) =>
      previa.cantidad !== null && previa.cantidad >= piso ? [previa.cantidad] : [],
    );
  return cantidades.length > 0 ? Math.max(...cantidades) : null;
}

/**
 * La sesión que conviene abrir hoy (`hoy` en formato AAAA-MM-DD), en este orden: la de hoy sin
 * terminar, la de hoy aunque esté terminada, la pendiente más reciente y, si no, la más reciente.
 */
export function sesionPorDefecto(sesiones: Sesion[], hoy: string): Sesion | null {
  const recientes = [...sesiones].sort(
    (a, b) => b.plan.fecha.localeCompare(a.plan.fecha) || b.id.localeCompare(a.id),
  );
  const pendiente = (s: Sesion) => estadoDeSesion(s.registro) !== 'completada';
  return (
    recientes.find((s) => s.plan.fecha === hoy && pendiente(s)) ??
    recientes.find((s) => s.plan.fecha === hoy) ??
    recientes.find((s) => s.plan.fecha <= hoy && pendiente(s)) ??
    recientes[0] ??
    null
  );
}
