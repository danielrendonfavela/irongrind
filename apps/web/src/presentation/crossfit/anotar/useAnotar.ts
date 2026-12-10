import type { SesionCrossfit } from '@irongrind/core';
import { useState } from 'react';
import { hoy } from '../../formato';
import { workoutVacio, type Borrador } from './borrador';

interface Captura {
  inicial: Borrador;
  id: string | null;
}

/** Qué workout se está anotando o corrigiendo, si hay uno. */
export function useAnotar(
  guardar: (workout: Borrador, id: string | null) => void,
  verDia: (dia: string) => void,
) {
  const [captura, setCaptura] = useState<Captura | null>(null);
  function abrir(nueva: Captura | null) {
    setCaptura(nueva);
    window.scrollTo(0, 0);
  }

  return {
    captura,
    nuevo: (dia: string | null) => {
      abrir({ inicial: workoutVacio(dia ?? hoy()), id: null });
    },
    corregir: ({ id, ...inicial }: SesionCrossfit) => {
      abrir({ inicial, id });
    },
    guardar: (workout: Borrador) => {
      guardar(workout, captura?.id ?? null);
      abrir(null);
      verDia(workout.fecha);
    },
    salir: () => {
      abrir(null);
    },
  };
}
