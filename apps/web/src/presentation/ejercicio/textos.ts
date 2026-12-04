import { pesoParaMostrar, type Medida, type UltimaVez, type Unidad } from '@irongrind/core';
import { fechaCorta } from '../formato';

export const SUFIJO: Record<Medida, string> = { reps: '', segundos: ' s', metros: ' m' };

export const ENCABEZADO: Record<Medida, string> = {
  reps: 'Reps',
  segundos: 'Seg',
  metros: 'Metros',
};

export const textoRir = (rir: number) => (rir === 4 ? '4+' : String(rir));

/** "Última vez (8 ene): 40×10 @3 · 45×10" */
export function textoUltimaVez(ultima: UltimaVez, unidad: Unidad): string {
  const series = ultima.series.map((s) => {
    const peso = s.peso === null ? '' : `${String(pesoParaMostrar(s.peso, s.unidad, unidad))}×`;
    const rir = s.rir === null ? '' : ` @${textoRir(s.rir)}`;
    return `${peso}${String(s.cantidad ?? '—')}${SUFIJO[ultima.medida]}${rir}`;
  });
  return `Última vez (${fechaCorta(ultima.fecha)}): ${series.join(' · ')}`;
}
