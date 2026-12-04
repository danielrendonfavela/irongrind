import type { SesionNueva, SesionRepository } from '@irongrind/core';
import { useState } from 'react';

/**
 * Guarda lo importado sin bloquear la pantalla: sin señal, la sesión queda en el teléfono pero la
 * confirmación del servidor no llega hasta después.
 */
export function useImportar(repositorio: SesionRepository, alAbrir: (id: string) => void) {
  const [importando, setImportando] = useState(false);
  const [fallo, setFallo] = useState(false);

  function guardar(nuevas: SesionNueva[]) {
    setImportando(false);
    setFallo(false);
    Promise.all(nuevas.map((nueva) => repositorio.crear(nueva))).then(
      (ids) => {
        const ultima = ids.at(-1);
        if (ultima) alAbrir(ultima);
      },
      () => {
        setFallo(true);
      },
    );
  }

  return {
    importando,
    fallo,
    guardar,
    abrir: () => {
      setImportando(true);
    },
    cerrar: () => {
      setImportando(false);
    },
  };
}
