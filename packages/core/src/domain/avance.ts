import { obtenerRegistroEjercicio } from './registro';
import type { RegistroEjercicio, Sesion } from './sesion';

export interface AvanceEjercicio {
  hechas: number;
  totales: number;
  completo: boolean;
}

/** Solo cuentan las series efectivas: las de aproximación calientan. */
export function avanceEjercicio(registro: RegistroEjercicio): AvanceEjercicio {
  const efectivas = registro.series.filter((s) => !s.aproximacion);
  const hechas = efectivas.filter((s) => s.hecha).length;
  const totales = efectivas.length;
  return { hechas, totales, completo: totales > 0 && hechas === totales };
}

/**
 * El ejercicio en el que se va: el último que se abrió, porque con la máquina ocupada se salta el
 * orden; si ese ya no está pendiente, el primero que falte. Antes de empezar o al terminar, ninguno.
 */
export function ejercicioActual(sesion: Sesion, ultimoAbierto: string | null): string | null {
  const { registro, plan } = sesion;
  if (!registro.inicio || registro.fin) return null;
  const pendientes = plan.ejercicios.filter((e) => {
    const r = obtenerRegistroEjercicio(registro, e.id);
    return !r.omitido && !avanceEjercicio(r).completo;
  });
  const actual = pendientes.find((e) => e.id === ultimoAbierto) ?? pendientes[0];
  return actual?.id ?? null;
}
