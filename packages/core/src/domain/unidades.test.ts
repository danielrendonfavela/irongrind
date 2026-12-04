import { describe, expect, it } from 'vitest';
import { convertirPeso, pesoParaMostrar } from './unidades';

describe('pesoParaMostrar', () => {
  it('convierte libras a kilos redondeando a una décima', () => {
    expect(pesoParaMostrar(45, 'lb', 'kg')).toBe(20.4);
  });

  it('convierte kilos a libras redondeando a una décima', () => {
    expect(pesoParaMostrar(20, 'kg', 'lb')).toBe(44.1);
  });

  it('deja el peso igual, solo redondeado, si la unidad no cambia', () => {
    expect(pesoParaMostrar(42.56, 'lb', 'lb')).toBe(42.6);
  });
});

describe('convertirPeso', () => {
  it('no redondea, para que sumar muchas series no acumule error', () => {
    expect(convertirPeso(45, 'lb', 'kg')).toBeCloseTo(20.41165665, 8);
  });

  it('una ida y vuelta regresa al valor original', () => {
    expect(convertirPeso(convertirPeso(135, 'lb', 'kg'), 'kg', 'lb')).toBeCloseTo(135, 10);
  });
});
