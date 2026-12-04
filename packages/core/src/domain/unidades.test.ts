import { describe, expect, it } from 'vitest';
import { convertirPeso } from './unidades';

describe('convertirPeso', () => {
  it('convierte libras a kilos redondeando a una décima', () => {
    expect(convertirPeso(45, 'lb', 'kg')).toBe(20.4);
  });

  it('convierte kilos a libras redondeando a una décima', () => {
    expect(convertirPeso(20, 'kg', 'lb')).toBe(44.1);
  });

  it('deja el peso igual, solo redondeado, si la unidad no cambia', () => {
    expect(convertirPeso(42.56, 'lb', 'lb')).toBe(42.6);
  });

  it('una ida y vuelta no se aleja más de una décima del original', () => {
    const ida = convertirPeso(135, 'lb', 'kg');
    expect(Math.abs(convertirPeso(ida, 'kg', 'lb') - 135)).toBeLessThanOrEqual(0.1);
  });
});
