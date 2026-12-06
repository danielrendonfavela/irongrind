import type { RegistroSesion } from './sesion';

function segundosEntre(desde: string, hasta: string): number {
  return Math.max(0, (Date.parse(hasta) - Date.parse(desde)) / 1000);
}

export function enPausa(registro: RegistroSesion): boolean {
  return registro.pausadoDesde !== undefined;
}

/** Solo se pausa una sesión en curso que corre. */
export function pausar(registro: RegistroSesion, ahora: Date): RegistroSesion {
  if (!registro.inicio || registro.fin || enPausa(registro)) return registro;
  return { ...registro, pausadoDesde: ahora.toISOString() };
}

/** El rato en pausa se suma a `pausadoSeg` y deja de correr. */
export function reanudar(registro: RegistroSesion, ahora: Date): RegistroSesion {
  const { pausadoDesde, ...corriendo } = registro;
  if (pausadoDesde === undefined) return registro;
  const pausado = (registro.pausadoSeg ?? 0) + segundosEntre(pausadoDesde, ahora.toISOString());
  return { ...corriendo, pausadoSeg: Math.round(pausado) };
}

/** Lo que dura la sesión sin contar las pausas. Si no ha terminado, cuenta hasta `ahora`. */
export function segundosActivos(registro: RegistroSesion, ahora: Date): number {
  if (!registro.inicio) return 0;
  const hasta = registro.fin ?? ahora.toISOString();
  const pausaAbierta = registro.pausadoDesde ? segundosEntre(registro.pausadoDesde, hasta) : 0;
  const total = segundosEntre(registro.inicio, hasta);
  return Math.max(0, total - (registro.pausadoSeg ?? 0) - pausaAbierta);
}

/** Minutos que duró una sesión terminada, sin pausas. `null` si no ha terminado. */
export function duracionMin(registro: RegistroSesion): number | null {
  if (!registro.fin) return null;
  return Math.round(segundosActivos(registro, new Date(registro.fin)) / 60);
}
