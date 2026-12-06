import type { Medida } from '@irongrind/core';

export const ENCABEZADO: Record<Medida, string> = {
  reps: 'Reps',
  segundos: 'Seg',
  metros: 'Metros',
};

export const textoRir = (rir: number) => (rir === 4 ? '4+' : String(rir));
