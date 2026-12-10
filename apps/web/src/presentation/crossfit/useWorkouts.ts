import type { CrossfitGuardados, CrossfitRepository } from '@irongrind/core';
import { useEffect, useState } from 'react';

export function useWorkouts(repositorio: CrossfitRepository) {
  const [guardados, setGuardados] = useState<CrossfitGuardados | null>(null);
  const [fallo, setFallo] = useState(false);
  const [noBorrado, setNoBorrado] = useState(false);
  useEffect(
    () =>
      repositorio.observar(setGuardados, () => {
        setFallo(true);
      }),
    [repositorio],
  );

  function borrar(id: string) {
    setNoBorrado(false);
    // Sin conexión la promesa queda pendiente; solo falla si el servidor lo rechaza.
    repositorio.borrar(id).catch(() => {
      setNoBorrado(true);
    });
  }

  const workouts = guardados?.workouts ?? [];
  return { guardados, workouts, fallo, borrar, noBorrado };
}
