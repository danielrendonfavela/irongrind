import type { Sesion, SesionCrossfit } from '@irongrind/core';
import { fechaLarga } from '../formato';

/** Lo que hay en un día del calendario. */
export interface DelDia {
  gym: Sesion[];
  crossfit: SesionCrossfit[];
}

export const DIA_LIBRE: DelDia = { gym: [], crossfit: [] };

export function agruparPorDia(sesiones: Sesion[], workouts: SesionCrossfit[]): Map<string, DelDia> {
  const dias = new Map<string, DelDia>();
  const dia = (fecha: string) => dias.get(fecha) ?? DIA_LIBRE;
  for (const sesion of sesiones) {
    const { fecha } = sesion.plan;
    dias.set(fecha, { ...dia(fecha), gym: [...dia(fecha).gym, sesion] });
  }
  for (const workout of workouts) {
    const { fecha } = workout;
    dias.set(fecha, { ...dia(fecha), crossfit: [...dia(fecha).crossfit, workout] });
  }
  return dias;
}

/**
 * Un día está hecho si todas sus rutinas de gym se terminaron. Un workout de CrossFit se anota
 * después de hacerlo, así que siempre cuenta como hecho.
 */
export function estadoDelDia({ gym, crossfit }: DelDia): 'libre' | 'hecho' | 'pendiente' {
  if (gym.length === 0 && crossfit.length === 0) return 'libre';
  return gym.every((s) => s.registro.fin) ? 'hecho' : 'pendiente';
}

/** Lo que dice un lector de pantalla al llegar a un día. */
export function etiquetaDelDia(fecha: string, { gym, crossfit }: DelDia): string {
  const detalle = [
    ...gym.map((s) => `Gym: ${s.plan.titulo}${s.registro.fin ? ' (completada)' : ''}`),
    ...crossfit.map((w) => (w.nombre ? `CrossFit: ${w.nombre}` : 'CrossFit')),
  ].join(', ');
  return detalle ? `${fechaLarga(fecha)} · ${detalle}` : fechaLarga(fecha);
}
