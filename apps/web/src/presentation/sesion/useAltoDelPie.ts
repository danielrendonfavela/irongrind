import { useEffect, useRef } from 'react';

/** Deja en `--alto-pie` lo que mide el pie, que cambia cuando entra o sale el descanso. */
export function useAltoDelPie() {
  const pantalla = useRef<HTMLDivElement>(null);
  const pie = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const observador = new ResizeObserver(([medida]) => {
      pantalla.current?.style.setProperty('--alto-pie', `${String(medida?.target.clientHeight)}px`);
    });
    if (pie.current) observador.observe(pie.current);
    return () => {
      observador.disconnect();
    };
  }, []);
  return { pantalla, pie };
}
