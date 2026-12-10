import type { Lift, Maximo } from '@irongrind/core';
import { fechaCorta } from '../formato';

/** De dónde sale el número: "de 155 × 6 por mano · 12 nov". */
export function origen({ marca, probado }: Maximo, porMano: boolean): string {
  const serie = probado ? '1RM probado' : `de ${String(marca.peso)} × ${String(marca.reps)}`;
  return `${serie}${porMano ? ' por mano' : ''} · ${fechaCorta(marca.fecha)}`;
}

export function tituloDelMaximo({ valor, probado }: Maximo, { porMano }: Lift): string {
  const que = probado ? '1RM probado' : 'Máx. estimado';
  return `${que} ${String(valor)} lb${porMano ? ' por mano' : ''}`;
}
