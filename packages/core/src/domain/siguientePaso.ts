import { obtenerRegistroEjercicio } from './registro';
import { nombreEnUso, type Sesion, type SerieRegistrada } from './sesion';

/** Etiquetas de las series: "Ap1", "Ap2" para aproximación y "1", "2"… para las efectivas. */
export function etiquetasSeries(series: Pick<SerieRegistrada, 'aproximacion'>[]): string[] {
  let aproximaciones = 0;
  let efectivas = 0;
  return series.map((s) =>
    s.aproximacion ? `Ap${String(++aproximaciones)}` : String(++efectivas),
  );
}

export interface Descanso {
  segundos: number;
  /** Qué sigue después del descanso, para mostrarlo en el temporizador. */
  siguiente: string;
  /** Terminó el ejercicio y toca moverse a otro. */
  cambiaEjercicio: boolean;
}

/**
 * Descanso que toca después de marcar una serie de `ejercicioId`.
 * `null` si ya no queda nada por hacer en la sesión.
 */
export function descansoTras(sesion: Sesion, ejercicioId: string): Descanso | null {
  const { ejercicios } = sesion.plan;
  const indice = ejercicios.findIndex((e) => e.id === ejercicioId);
  const ejercicio = ejercicios[indice];
  if (!ejercicio) throw new Error(`La sesión no tiene el ejercicio "${ejercicioId}"`);

  const registro = obtenerRegistroEjercicio(sesion.registro, ejercicioId);
  const pendiente = registro.series.findIndex((s) => !s.hecha);
  if (pendiente >= 0) {
    const etiqueta = etiquetasSeries(registro.series)[pendiente] ?? '';
    return {
      segundos: ejercicio.descansoSeg,
      siguiente: `${nombreEnUso(ejercicio, registro)} · serie ${etiqueta}`,
      cambiaEjercicio: false,
    };
  }

  const proximo = ejercicios
    .slice(indice + 1)
    .find((e) => !obtenerRegistroEjercicio(sesion.registro, e.id).omitido);
  if (!proximo) return null;
  const registroProximo = obtenerRegistroEjercicio(sesion.registro, proximo.id);
  return {
    segundos: ejercicio.descansoSeg,
    siguiente: `${proximo.bloque}. ${nombreEnUso(proximo, registroProximo)}`,
    cambiaEjercicio: true,
  };
}
