import type { Alarma, Descanso } from '@irongrind/core';
import { useCallback, useEffect, useRef, useState } from 'react';

export interface DescansoActivo extends Descanso {
  /** Instante en que termina (ms). Se calcula contra el reloj para sobrevivir al bloqueo. */
  fin: number;
  /** Instante en que se pausó (ms), si lo está. */
  pausadoEn?: number;
}

/** Sumar tiempo a un descanso ya cumplido cuenta desde ahora, no desde que terminó. */
export function alargar(activo: DescansoActivo, segundos: number, ahora: number): DescansoActivo {
  const falta = Math.max(0, activo.fin - ahora);
  return {
    ...activo,
    segundos: falta === 0 ? segundos : activo.segundos + segundos,
    fin: ahora + falta + segundos * 1000,
  };
}

/** En pausa el descanso se congela: al reanudar, lo que faltaba sigue faltando. */
export function pausarDescanso(activo: DescansoActivo, ahora: number): DescansoActivo {
  return activo.pausadoEn === undefined ? { ...activo, pausadoEn: ahora } : activo;
}

export function reanudarDescanso(activo: DescansoActivo, ahora: number): DescansoActivo {
  const { pausadoEn, ...corriendo } = activo;
  return pausadoEn === undefined ? activo : { ...corriendo, fin: activo.fin + (ahora - pausadoEn) };
}

export function useDescanso(alarma: Alarma) {
  const [activo, setActivo] = useState<DescansoActivo | null>(null);
  const [ahora, setAhora] = useState(0);
  const sono = useRef(false);

  useEffect(() => {
    if (!activo || activo.pausadoEn !== undefined) return;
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

  const agregar = useCallback((segundos: number) => {
    sono.current = false;
    setAhora(Date.now());
    setActivo((d) => d && alargar(d, segundos, d.pausadoEn ?? Date.now()));
  }, []);

  const pausar = useCallback(() => {
    setActivo((d) => d && pausarDescanso(d, Date.now()));
  }, []);

  const reanudar = useCallback(() => {
    setAhora(Date.now());
    setActivo((d) => d && reanudarDescanso(d, Date.now()));
  }, []);

  // Negativo cuando ya se cumplió: es el tiempo que se lleva de más.
  const restante = activo ? (activo.fin - (activo.pausadoEn ?? ahora)) / 1000 : 0;
  return { activo, restante, empezar, parar, agregar, pausar, reanudar };
}
