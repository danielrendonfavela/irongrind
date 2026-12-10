import { describe, expect, it } from 'vitest';
import { crossfit } from '../pruebas/fabricas';
import { crossfitDesdeDocumento, crossfitSchema, documentoDeCrossfit } from './crossfit';
import { validar } from './sesion';

const minimo = {
  fecha: '2026-12-09',
  bloques: [{ formato: 'for_time', ejercicios: [{ nombre: 'Burpee', cantidad: [50] }] }],
};

describe('workout de CrossFit', () => {
  it('basta la fecha y un bloque: se asume solo, en reps y sin resultado', () => {
    const r = validar(crossfitSchema, minimo);
    expect(r.ok && r.valor.personas).toBe(1);
    expect(r.ok && r.valor.bloques[0]?.ejercicios[0]?.medida).toBe('reps');
    expect(r.ok && r.valor.bloques[0]?.resultado).toBeUndefined();
  });

  it('rechaza un bloque sin ejercicios', () => {
    const r = validar(crossfitSchema, {
      ...minimo,
      bloques: [{ formato: 'amrap', ejercicios: [] }],
    });
    expect(r.ok).toBe(false);
  });

  it('lo guardado se vuelve a leer igual', () => {
    const sesion = crossfit('abc', {
      nombre: 'Mix',
      personas: 2,
      bloques: [
        {
          formato: 'for_time',
          timeCapSeg: 2100,
          buyIn: [{ nombre: 'Run', cantidad: [1], medida: 'mi', unidadPeso: 'lb' }],
          ejercicios: [
            {
              nombre: 'Strict pull-up',
              cantidad: [50],
              medida: 'reps',
              unidadPeso: 'lb',
              escalado: [
                { nombre: 'Strict pull-up', cantidad: [25], medida: 'reps', unidadPeso: 'lb' },
                { nombre: 'Jumping pull-up', cantidad: [25], medida: 'reps', unidadPeso: 'lb' },
              ],
            },
          ],
          buyOut: [],
          resultado: { tiempoSeg: 2110, pasadoDelCap: true },
        },
      ],
    });
    const leida = crossfitDesdeDocumento('abc', documentoDeCrossfit(sesion));
    expect(leida).toEqual({ ok: true, valor: sesion });
  });

  it('no interpreta una versión que no conoce', () => {
    const documento = { ...documentoDeCrossfit(crossfit('abc')), schemaVersion: 9 };
    expect(crossfitDesdeDocumento('abc', documento).ok).toBe(false);
  });
});
