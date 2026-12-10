import type { CrossfitGuardados, CrossfitRepository, SesionCrossfit } from '@irongrind/core';
import { useEffect, useState } from 'react';

export function useWorkouts(repositorio: CrossfitRepository) {
  const [guardados, setGuardados] = useState<CrossfitGuardados | null>(null);
  const [fallo, setFallo] = useState(false);
  const [noBorrado, setNoBorrado] = useState(false);
  const [noGuardado, setNoGuardado] = useState(false);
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

  /** Sin `id` es uno nuevo. */
  function guardar(workout: Omit<SesionCrossfit, 'id'>, id: string | null) {
    setNoGuardado(false);
    const escritura = id
      ? repositorio.guardar({ ...workout, id })
      : repositorio.crear(workout).confirmada;
    escritura.catch(() => {
      setNoGuardado(true);
    });
  }

  return {
    guardar,
    noGuardado,
    workouts: guardados?.workouts ?? [],
    ilegibles: guardados?.ilegibles.length ?? 0,
    cargando: !guardados && !fallo,
    fallo,
    borrar,
    noBorrado,
  };
}
