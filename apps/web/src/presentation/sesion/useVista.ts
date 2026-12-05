import { useState } from 'react';

export type Vista =
  { en: 'lista' } | { en: 'calentamiento' } | { en: 'cierre' } | { en: 'ejercicio'; id: string };

/** El lugar de cada pantalla en el recorrido: dice hacia dónde se desliza al cambiar. */
function posicion(vista: Vista, ejercicios: string[]): number {
  if (vista.en === 'lista') return 0;
  if (vista.en === 'calentamiento') return 1;
  if (vista.en === 'cierre') return ejercicios.length + 2;
  return ejercicios.indexOf(vista.id) + 2;
}

export function useVista(ejercicios: string[]) {
  const [vista, setVista] = useState<Vista>({ en: 'lista' });
  // Nulo al principio: la pantalla con la que se abre no entra deslizándose.
  const [sentido, setSentido] = useState<'adelante' | 'atras' | null>(null);
  const [ultimoAbierto, setUltimoAbierto] = useState<string | null>(null);

  function abrir(nueva: Vista) {
    if (nueva.en === 'ejercicio') setUltimoAbierto(nueva.id);
    setSentido(posicion(nueva, ejercicios) > posicion(vista, ejercicios) ? 'adelante' : 'atras');
    setVista(nueva);
    window.scrollTo(0, 0);
  }

  const clave = vista.en === 'ejercicio' ? `ejercicio:${vista.id}` : vista.en;
  return { vista, clave, sentido, ultimoAbierto, abrir };
}
