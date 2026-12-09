export interface Punto {
  x: number;
  y: number;
}

/** Solo cuenta si empieza pegado al borde, donde no hay nada que deslizar. */
const BORDE = 30;
const RECORRIDO_MIN = 70;

export function esGestoDeRegreso(inicio: Punto, fin: Punto): boolean {
  const avance = fin.x - inicio.x;
  const desvio = Math.abs(fin.y - inicio.y);
  return inicio.x <= BORDE && avance >= RECORRIDO_MIN && desvio < avance / 2;
}
