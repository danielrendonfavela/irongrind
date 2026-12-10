import { useEffect, useRef, useState } from 'react';

/** Cuál página se está viendo y cómo ir a otra. */
export function useCarrusel(total: number) {
  const carrusel = useRef<HTMLDivElement>(null);
  const [actual, setActual] = useState(0);
  const anterior = useRef(total);

  /** Dónde queda cada página, medido desde la primera. */
  function posiciones(nodo: HTMLElement): number[] {
    const paginas = [...nodo.children] as HTMLElement[];
    return paginas.map((p) => p.offsetLeft - (paginas[0]?.offsetLeft ?? 0));
  }

  function ir(indice: number) {
    const nodo = carrusel.current;
    if (!nodo) return;
    setActual(indice);
    nodo.scrollTo({ left: posiciones(nodo)[indice] ?? 0, behavior: 'smooth' });
  }

  // Al agregar un ejercicio se salta a él.
  useEffect(() => {
    if (total > anterior.current) ir(total - 1);
    anterior.current = total;
  });

  function alDeslizar() {
    const nodo = carrusel.current;
    if (!nodo?.clientWidth) return;
    // La última no siempre alcanza a quedar pegada a la izquierda.
    if (nodo.scrollLeft >= nodo.scrollWidth - nodo.clientWidth - 2) {
      setActual(total - 1);
      return;
    }
    const lejos = posiciones(nodo).map((p) => Math.abs(p - nodo.scrollLeft));
    setActual(lejos.indexOf(Math.min(...lejos)));
  }

  return { carrusel, actual: Math.min(actual, total - 1), ir, alDeslizar };
}
