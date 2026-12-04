import type { Pantalla } from '@irongrind/core';
import { useCallback, useEffect, useRef, useState } from 'react';

export function usePantalla(pantalla: Pantalla) {
  const [encendida, setEncendida] = useState(false);
  const soltar = useRef<(() => void) | null>(null);

  const encender = useCallback(async () => {
    try {
      soltar.current?.();
      soltar.current = await pantalla.mantenerEncendida();
      setEncendida(true);
    } catch {
      // El navegador lo negó (batería baja, sin soporte): el botón lo refleja.
      setEncendida(false);
    }
  }, [pantalla]);

  const apagar = useCallback(() => {
    soltar.current?.();
    soltar.current = null;
    setEncendida(false);
  }, []);

  // El sistema suelta el bloqueo al salir de la app; al volver hay que pedirlo otra vez.
  useEffect(() => {
    const volver = () => {
      if (encendida && document.visibilityState === 'visible') void encender();
    };
    document.addEventListener('visibilitychange', volver);
    return () => {
      document.removeEventListener('visibilitychange', volver);
    };
  }, [encendida, encender]);

  useEffect(() => () => soltar.current?.(), []);

  return { encendida, encender, apagar };
}
