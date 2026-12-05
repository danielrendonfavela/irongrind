import { describe, expect, it } from 'vitest';
import { fechaCorta, fechaLarga, reloj } from './formato';

describe('formato', () => {
  it('muestra la fecha sin correrse de día por la zona horaria', () => {
    expect(fechaLarga('2026-12-03')).toBe('Jue 3 dic');
    expect(fechaCorta('2026-01-15')).toBe('15 ene');
  });

  it('muestra el tiempo como reloj', () => {
    expect(reloj(0)).toBe('0:00');
    expect(reloj(125)).toBe('2:05');
    expect(reloj(3725)).toBe('1:02:05');
    expect(reloj(-3)).toBe('0:00');
  });
});
