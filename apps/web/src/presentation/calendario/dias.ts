import type { Sesion } from '@irongrind/core';
import { fechaLarga } from '../formato';

export function rutinasPorDia(sesiones: Sesion[]): Map<string, Sesion[]> {
  const dias = new Map<string, Sesion[]>();
  for (const sesion of sesiones) {
    const { fecha } = sesion.plan;
    dias.set(fecha, [...(dias.get(fecha) ?? []), sesion]);
  }
  return dias;
}

/** Un día está hecho solo si todas sus rutinas se terminaron. */
export function estadoDelDia(rutinas: Sesion[]): 'libre' | 'hecho' | 'pendiente' {
  if (rutinas.length === 0) return 'libre';
  return rutinas.every((s) => s.registro.fin) ? 'hecho' : 'pendiente';
}

/** Lo que dice un lector de pantalla al llegar a un día. */
export function etiquetaDelDia(dia: string, rutinas: Sesion[]): string {
  const detalle = rutinas
    .map((s) => `${s.plan.titulo}${s.registro.fin ? ' (completada)' : ''}`)
    .join(', ');
  return detalle ? `${fechaLarga(dia)} · ${detalle}` : fechaLarga(dia);
}
