import type { Pantalla } from '@irongrind/core';
import { useEffect } from 'react';

/** Mantiene la pantalla encendida mientras `mantener` sea verdadero. */
export function usePantalla(pantalla: Pantalla, mantener: boolean) {
  useEffect(() => {
    if (!mantener) return;
    let soltar: (() => void) | null = null;
    let cerrado = false;

    const pedir = () => {
      pantalla.mantenerEncendida().then(
        (liberar) => {
          if (cerrado) {
            liberar();
            return;
          }
          soltar?.();
          soltar = liberar;
        },
        () => {
          // El iPhone lo negó (bajo consumo, sin soporte): no hay nada que reintentar ni mostrar.
        },
      );
    };
    // El sistema suelta el bloqueo al salir de la app; al volver hay que pedirlo otra vez.
    const alVolver = () => {
      if (document.visibilityState === 'visible') pedir();
    };

    pedir();
    document.addEventListener('visibilitychange', alVolver);
    return () => {
      cerrado = true;
      soltar?.();
      document.removeEventListener('visibilitychange', alVolver);
    };
  }, [pantalla, mantener]);
}
