import { useState } from 'react';

export type Vista =
  { en: 'lista' } | { en: 'calentamiento' } | { en: 'cierre' } | { en: 'ejercicio'; id: string };

export function useVista() {
  const [vista, setVista] = useState<Vista>({ en: 'lista' });
  const [ultimoAbierto, setUltimoAbierto] = useState<string | null>(null);

  function abrir(nueva: Vista) {
    if (nueva.en === 'ejercicio') setUltimoAbierto(nueva.id);
    setVista(nueva);
    window.scrollTo(0, 0);
  }

  return { vista, ultimoAbierto, abrir };
}
