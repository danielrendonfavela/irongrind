import type { Preferencias } from '@irongrind/core';
import { useState } from 'react';

export interface Favoritos {
  tiene: (clave: string) => boolean;
  alternar: (clave: string) => void;
}

/** Los marcados con estrella. Se guardan en este teléfono. */
export function useFavoritos(preferencias: Preferencias, lista: 'lifts' | 'wods'): Favoritos {
  const donde = `favoritos.${lista}`;
  const [claves, setClaves] = useState(
    () => new Set(preferencias.leer(donde)?.split('\n').filter(Boolean)),
  );
  return {
    tiene: (clave) => claves.has(clave),
    alternar(clave) {
      const nuevas = new Set(claves);
      if (!nuevas.delete(clave)) nuevas.add(clave);
      preferencias.guardar(donde, [...nuevas].join('\n'));
      setClaves(nuevas);
    },
  };
}
