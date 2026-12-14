import { describe, expect, it } from 'vitest';
import { porDia, type Marca } from './records';

const marca = (peso: number, reps: number, fecha: string): Marca => ({ peso, reps, fecha });

describe('porDia', () => {
  it('ordena los días y toma la serie más pesada de cada uno, sin estimar', () => {
    const marcas = [
      marca(50, 8, '2026-12-06'),
      marca(45, 10, '2026-11-22'),
      marca(45, 10, '2026-12-06'),
    ];

    expect(porDia(marcas)).toEqual([
      { fecha: '2026-11-22', maximo: 45, series: [{ peso: 45, reps: 10 }] },
      {
        fecha: '2026-12-06',
        maximo: 50,
        series: [
          { peso: 50, reps: 8 },
          { peso: 45, reps: 10 },
        ],
      },
    ]);
  });
});
