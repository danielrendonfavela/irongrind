import type { Bloque, SesionCrossfit } from './crossfit';
import { firmaBloque } from './repetidos';

export interface Intento {
  sesion: SesionCrossfit;
  /** Posición del bloque en la sesión, desde 0. */
  posicion: number;
  bloque: Bloque;
}

/** Un workout con reloj y todas las veces que se hizo. */
export interface Wod {
  clave: string;
  nombre?: string;
  /** El más reciente primero. */
  intentos: [Intento, ...Intento[]];
}

/** La fuerza no es un WOD: sus pesos ya salen en los récords de levantamientos. */
const esWod = (bloque: Bloque) => bloque.formato !== 'fuerza';

/** El nombre de una sesión solo nombra a su WOD si no tiene otro. */
function nombreDe({ sesion }: Intento): string | undefined {
  return sesion.bloques.filter(esWod).length === 1 ? sesion.nombre : undefined;
}

/** Los WODs hechos, el más reciente primero. */
export function wods(sesiones: SesionCrossfit[]): Wod[] {
  const porClave = new Map<string, Wod>();
  for (const sesion of [...sesiones].sort((a, b) => b.fecha.localeCompare(a.fecha))) {
    sesion.bloques.forEach((bloque, posicion) => {
      if (!esWod(bloque)) return;
      const clave = firmaBloque(bloque);
      const intento = { sesion, posicion, bloque };
      const wod = porClave.get(clave);
      if (wod) wod.intentos.push(intento);
      else porClave.set(clave, { clave, intentos: [intento] });
    });
  }
  return [...porClave.values()].map((wod) => {
    const nombre = wod.intentos.map(nombreDe).find((n) => n !== undefined);
    return nombre ? { ...wod, nombre } : wod;
  });
}
