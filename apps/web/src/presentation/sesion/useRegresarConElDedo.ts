import { useEffect, useEffectEvent } from 'react';
import { esGestoDeRegreso, type Punto } from './gestoRegreso';

/**
 * Deslizar desde el borde izquierdo. Se detecta en la app y no con el historial del navegador, así
 * no hay dos mecanismos que puedan dispararse a la vez. Escucha en la ventana porque el borde cae
 * en el margen de la página, fuera del contenido.
 */
export function useRegresarConElDedo(activo: boolean, alRegresar: () => void) {
  const regresar = useEffectEvent(alRegresar);
  useEffect(() => {
    if (!activo) return;
    let inicio: Punto | null = null;
    const punto = (toque: Touch) => ({ x: toque.clientX, y: toque.clientY });
    const empezar = (e: TouchEvent) => {
      const [toque, otro] = e.touches;
      // Con una hoja abierta, el dedo es de la hoja.
      inicio = toque && !otro && !document.querySelector('dialog[open]') ? punto(toque) : null;
    };
    const soltar = (e: TouchEvent) => {
      const toque = e.changedTouches[0];
      if (inicio && toque && esGestoDeRegreso(inicio, punto(toque))) regresar();
      inicio = null;
    };
    window.addEventListener('touchstart', empezar, { passive: true });
    window.addEventListener('touchend', soltar);
    return () => {
      window.removeEventListener('touchstart', empezar);
      window.removeEventListener('touchend', soltar);
    };
  }, [activo]);
}
