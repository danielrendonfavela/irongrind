import { describe, expect, it } from 'vitest';
import { leerNumero } from './numero';

describe('leerNumero', () => {
  it('acepta coma o punto decimal', () => {
    expect(leerNumero('22,5', false)).toBe(22.5);
    expect(leerNumero('22.', false)).toBe(22);
  });

  it('vacío, texto o negativo es sin dato', () => {
    expect(leerNumero('', false)).toBeNull();
    expect(leerNumero('abc', false)).toBeNull();
    expect(leerNumero('-5', false)).toBeNull();
  });

  it('redondea cuando el campo es entero', () => {
    expect(leerNumero('8.6', true)).toBe(9);
  });
});
