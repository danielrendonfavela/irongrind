import { describe, expect, it } from 'vitest';
import { ejercicio, sesion } from '../pruebas/fabricas';
import { calcularEstadisticas } from './estadisticas';
import { alternarOmitido, alternarSerieHecha, editarSerie } from './registro';
import type { Sesion } from './sesion';

const AHORA = new Date('2026-12-04T01:30:00.000Z');

function marcar(s: Sesion, marcas: [string, number][]): Sesion {
  let registro = s.registro;
  for (const [id, i] of marcas) registro = alternarSerieHecha(registro, id, i, AHORA);
  return { ...s, registro };
}

describe('calcularEstadisticas', () => {
  it('las series de aproximación no cuentan en el total ni en el volumen', () => {
    const s = marcar(sesion(), [['a', 0]]);
    const e = calcularEstadisticas(s, 'lb');
    expect(e.totales).toBe(6);
    expect(e.hechas).toBe(0);
    expect(e.volumen).toBe(0);
  });

  it('los ejercicios omitidos salen del total', () => {
    const s = sesion();
    const omitido = { ...s, registro: alternarOmitido(s.registro, 'c') };
    expect(calcularEstadisticas(omitido, 'lb').totales).toBe(4);
  });

  it('el volumen cuenta las dos mancuernas cuando el peso es por mano', () => {
    const s = marcar(sesion(), [['a', 1]]);
    expect(calcularEstadisticas(s, 'lb').volumen).toBe(40 * 10 * 2);
  });

  it('el volumen cuenta los dos lados cuando las reps son por lado', () => {
    const s = sesion('s1', {
      ejercicios: [ejercicio('a', { porLado: true, porMano: true })],
    });
    expect(calcularEstadisticas(marcar(s, [['a', 0]]), 'lb').volumen).toBe(40 * 10 * 4);
  });

  it('los ejercicios medidos en segundos o metros no suman volumen', () => {
    const s = sesion('s1', {
      ejercicios: [ejercicio('a', { medida: 'segundos', porMano: true })],
    });
    const e = calcularEstadisticas(marcar(s, [['a', 0]]), 'lb');
    expect(e.hechas).toBe(1);
    expect(e.volumen).toBe(0);
  });

  it('suma series capturadas en distintas unidades en la unidad pedida', () => {
    const s = sesion('s1', { ejercicios: [ejercicio('a')] });
    const enKg = { ...s, registro: editarSerie(s.registro, 'a', 1, { peso: 20, unidad: 'kg' }) };
    const marcas: [string, number][] = [
      ['a', 0],
      ['a', 1],
    ];
    const e = calcularEstadisticas(marcar(enKg, marcas), 'kg');
    // 40 lb × 10 = 181.4 kg, más 20 kg × 10 = 200 kg.
    expect(e.volumen).toBe(381);
  });
});
