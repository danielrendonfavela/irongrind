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

/** Lo que cambia al anotar una serie: `suyo` es el máximo que sale de ella sola. */
export function efectoDe(antes: Maximo | null, suyo: Maximo | null, despues: Maximo | null) {
  if (!suyo) {
    return {
      titulo: 'Máximo estimado',
      valor: '—',
      nota: 'Se calcula con series de 1 a 10 reps.',
    };
  }
  return {
    titulo: suyo.probado ? '1RM probado' : 'Máximo estimado',
    valor: `${String(suyo.valor)} lb`,
    nota: comparado(antes?.valor, despues?.valor ?? suyo.valor),
  };
}

function comparado(antes: number | undefined, despues: number): string {
  if (antes === undefined) return 'Es tu primer récord de este levantamiento.';
  if (despues > antes) return `Nuevo récord: antes ${String(antes)} lb.`;
  if (despues === antes) return `Tu récord sigue en ${String(antes)} lb.`;
  return `Reemplaza al estimado: tu récord pasa de ${String(antes)} a ${String(despues)} lb.`;
}
