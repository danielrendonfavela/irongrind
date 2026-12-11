import { describe, expect, it } from 'vitest';
import { bloqueCrossfit, crossfit } from '../pruebas/fabricas';
import type { Bloque, Resultado } from './crossfit';
import { mejorMarca } from './marcasWod';
import { wods } from './wods';

function deLosIntentos(...intentos: [string, Resultado, Partial<Bloque>?][]) {
  const [wod] = wods(
    intentos.map(([fecha, resultado, cambios]) =>
      crossfit(fecha, { fecha, bloques: [bloqueCrossfit({ ...cambios, resultado })] }),
    ),
  );
  if (!wod) throw new Error('no hay WOD');
  return mejorMarca(wod);
}

describe('mejor marca de un WOD', () => {
  it('por tiempo gana el menor, y dice cuánto bajó', () => {
    const marca = deLosIntentos(
      ['2026-10-01', { tiempoSeg: 600 }],
      ['2026-11-01', { tiempoSeg: 470 }],
    );
    expect(marca?.intento.sesion.fecha).toBe('2026-11-01');
    expect(marca?.mejora).toEqual({ cuanto: 130, de: 'tiempo' });
  });

  it('quien no terminó no tiene mejor tiempo', () => {
    const marca = deLosIntentos(
      ['2026-10-01', { tiempoSeg: 600 }],
      ['2026-11-01', { tiempoSeg: 300, llegoHasta: 'ronda 2' }],
    );
    expect(marca?.intento.sesion.fecha).toBe('2026-10-01');
    expect(marca?.mejora).toBeUndefined();
  });

  it('no terminar la última vez no borra el mejor tiempo', () => {
    const marca = deLosIntentos(
      ['2026-10-01', { tiempoSeg: 600 }],
      ['2026-11-01', { rondas: 2, llegoHasta: 'ronda 3' }],
    );
    expect(marca?.intento.sesion.fecha).toBe('2026-10-01');
  });

  it('en rondas, con las mismas completas ganan las reps extra', () => {
    const marca = deLosIntentos(
      ['2026-10-01', { rondas: 4, reps: 10 }],
      ['2026-11-01', { rondas: 4, reps: 36 }],
    );
    expect(marca?.mejora).toEqual({ cuanto: 26, de: 'reps' });
  });

  it('sin resultados no hay marca', () => {
    expect(deLosIntentos(['2026-10-01', {}])).toBeNull();
  });
});
