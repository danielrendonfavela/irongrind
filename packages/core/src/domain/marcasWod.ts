import { fueEscalado, repsTotales, type Bloque } from './crossfit';
import type { Intento, Wod } from './wods';

type TipoDePuntaje = 'tiempo' | 'rondas' | 'reps';

interface Puntaje {
  tipo: TipoDePuntaje;
  /** Segundos, rondas o reps. */
  valor: number;
  /** Las reps de la ronda que no se completó. */
  extra: number;
}

/** El tiempo solo cuenta si se terminó: el de quien no acabó es el del time cap. */
function tiempoDe({ resultado, rondas }: Bloque): number | undefined {
  if (!resultado || resultado.llegoHasta) return undefined;
  // Pasado el cap y a ojo: no sirve para decir cuál fue el mejor.
  if (resultado.pasadoDelCap && resultado.aproximado) return undefined;
  const sets = resultado.tiemposPorSetSeg;
  if (sets && sets.length === rondas) return sets.reduce((suma, t) => suma + t, 0);
  return resultado.tiempoSeg;
}

function puntajeDe(bloque: Bloque): Puntaje | null {
  const tiempo = tiempoDe(bloque);
  if (tiempo) return { tipo: 'tiempo', valor: tiempo, extra: 0 };
  const { resultado } = bloque;
  if (!resultado) return null;
  if (resultado.rondas !== undefined) {
    return { tipo: 'rondas', valor: resultado.rondas, extra: resultado.reps ?? 0 };
  }
  const reps = repsTotales(resultado);
  return reps === undefined ? null : { tipo: 'reps', valor: reps, extra: 0 };
}

/** Positivo si `a` es mejor marca que `b`. */
function ventaja(a: Puntaje, b: Puntaje): number {
  if (a.tipo === 'tiempo') return b.valor - a.valor;
  return a.valor - b.valor || a.extra - b.extra;
}

export interface MejorMarca {
  intento: Intento;
  tipo: TipoDePuntaje;
  /** Cuánto superó a lo mejor que había antes: segundos, rondas o reps. Ausente si no superó nada. */
  mejora?: { cuanto: number; de: TipoDePuntaje };
}

function mejoraDe(nueva: Puntaje, anterior: Puntaje): MejorMarca['mejora'] {
  if (ventaja(nueva, anterior) <= 0) return undefined;
  if (nueva.tipo === 'tiempo') return { cuanto: anterior.valor - nueva.valor, de: 'tiempo' };
  if (nueva.valor > anterior.valor) return { cuanto: nueva.valor - anterior.valor, de: nueva.tipo };
  return { cuanto: nueva.extra - anterior.extra, de: 'reps' };
}

/**
 * La mejor vez que se hizo. Lo que se hizo como se pedía manda sobre lo escalado, y solo se
 * comparan marcas de la misma clase.
 */
export function mejorMarca({ intentos }: Wod): MejorMarca | null {
  const conPuntaje = intentos.flatMap((intento) => {
    const puntaje = puntajeDe(intento.bloque);
    return puntaje ? [{ intento, puntaje }] : [];
  });
  const sinEscalar = conPuntaje.filter((c) => !fueEscalado(c.intento.bloque));
  const candidatos = sinEscalar.length > 0 ? sinEscalar : conPuntaje;
  // Haber terminado alguna vez vale más que cualquier avance sin terminar.
  const tipo = candidatos.some((c) => c.puntaje.tipo === 'tiempo')
    ? 'tiempo'
    : candidatos[0]?.puntaje.tipo;
  const comparables = candidatos.filter((c) => c.puntaje.tipo === tipo);
  const [mejor] = [...comparables].sort((a, b) => ventaja(b.puntaje, a.puntaje));
  if (!mejor) return null;
  const antes = comparables
    .filter((c) => c.intento.sesion.fecha < mejor.intento.sesion.fecha)
    .sort((a, b) => ventaja(b.puntaje, a.puntaje))[0];
  const mejora = antes && mejoraDe(mejor.puntaje, antes.puntaje);
  const marca = { intento: mejor.intento, tipo: mejor.puntaje.tipo };
  return mejora ? { ...marca, mejora } : marca;
}
