import { describe, expect, it } from 'vitest';
import { convertirPeso, convertirTexto, pesoParaMostrar } from './unidades';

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

describe('convertirTexto', () => {
  it('convierte rangos y cargas sueltas dentro de una indicación', () => {
    expect(convertirTexto('40–50 lb por mano', 'lb', 'kg')).toBe('18.1–22.7 kg por mano');
    expect(convertirTexto('Empieza con 50 lb', 'lb', 'kg')).toBe('Empieza con 22.7 kg');
  });

  it('no toca un texto sin cargas ni en la misma unidad', () => {
    expect(convertirTexto('Carga para 10 con RIR 3', 'lb', 'kg')).toBe('Carga para 10 con RIR 3');
    expect(convertirTexto('50 lb', 'lb', 'lb')).toBe('50 lb');
  });
});
