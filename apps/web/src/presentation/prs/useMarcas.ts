import type { MarcaAMano, MarcaRepository, MarcasGuardadas } from '@irongrind/core';
import { useEffect, useState } from 'react';

/** Las marcas anotadas a mano. Si no cargan, los récords de las sesiones siguen ahí. */
export function useMarcas(repositorio: MarcaRepository) {
  const [guardadas, setGuardadas] = useState<MarcasGuardadas | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  useEffect(
    () =>
      repositorio.observar(setGuardadas, () => {
        setAviso('No se pudieron cargar los PRs que anotaste a mano.');
      }),
    [repositorio],
  );

  // Sin conexión la promesa queda pendiente; solo falla si el servidor la rechaza.
  function intentar(escritura: Promise<void>, siFalla: string) {
    setAviso(null);
    escritura.catch(() => {
      setAviso(siFalla);
    });
  }

  const ilegibles = guardadas?.ilegibles.length ?? 0;
  return {
    marcas: guardadas?.marcas ?? [],
    aviso: aviso ?? (ilegibles > 0 ? `${String(ilegibles)} PR(s) no se pudieron leer.` : null),
    crear: (marca: Omit<MarcaAMano, 'id'>) => {
      intentar(repositorio.crear(marca), 'No se pudo guardar el PR. Inténtalo de nuevo.');
    },
    borrar: (id: string) => {
      intentar(repositorio.borrar(id), 'No se pudo borrar el PR. Inténtalo de nuevo.');
    },
  };
}
