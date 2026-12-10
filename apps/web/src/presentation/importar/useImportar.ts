import type { SesionNueva, SesionRepository } from '@irongrind/core';
import { useState } from 'react';

/**
 * Guarda lo importado sin bloquear la pantalla: sin señal, la sesión queda en el teléfono pero la
 * confirmación del servidor no llega hasta después.
 */
export function useImportar(repositorio: SesionRepository, alAbrir: (id: string) => void) {
  const [importando, setImportando] = useState(false);
  const [fallo, setFallo] = useState(false);

  function guardar(nuevas: SesionNueva[], abrirla = true) {
    setImportando(false);
    setFallo(false);
    const creadas = nuevas.map((nueva) => repositorio.crear(nueva));
    const ultima = creadas.at(-1);
    // Se abre ya: esperar la confirmación haría saltar de sesión al volver la señal.
    if (ultima && abrirla) alAbrir(ultima.id);
    Promise.all(creadas.map((c) => c.confirmada)).catch(() => {
      setFallo(true);
    });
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
