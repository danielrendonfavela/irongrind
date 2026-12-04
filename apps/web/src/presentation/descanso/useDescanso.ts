import type { Alarma, Descanso } from '@irongrind/core';
import { useCallback, useEffect, useRef, useState } from 'react';

export interface DescansoActivo extends Descanso {
  /** Instante en que termina (ms). Se calcula contra el reloj para sobrevivir al bloqueo. */
  fin: number;
}

export function useDescanso(alarma: Alarma) {
  const [activo, setActivo] = useState<DescansoActivo | null>(null);
  const [ahora, setAhora] = useState(0);
  const sono = useRef(false);

  useEffect(() => {
    if (!activo) return;
    const tic = setInterval(() => {
      setAhora(Date.now());
      if (Date.now() >= activo.fin && !sono.current) {
        sono.current = true;
        alarma.sonar();
      }
    }, 250);
    return () => {
      clearInterval(tic);
    };
  }, [activo, alarma]);

  const empezar = useCallback((descanso: Descanso) => {
    sono.current = false;
    setAhora(Date.now());
    setActivo({ ...descanso, fin: Date.now() + descanso.segundos * 1000 });
  }, []);

  const parar = useCallback(() => {
    setActivo(null);
  }, []);

  const ajustar = useCallback((segundos: number) => {
    setActivo((d) => {
      if (!d) return d;
      const fin = d.fin + segundos * 1000;
      if (fin > Date.now()) sono.current = false;
      return { ...d, fin };
    });
  }, []);

  const restante = activo ? (activo.fin - ahora) / 1000 : 0;
  return { activo, restante, empezar, parar, ajustar };
}
