import { describe, expect, it } from 'vitest';
import { alargar } from './useDescanso';

const activo = { segundos: 60, siguiente: 'serie 2', cambiaEjercicio: false, fin: 100_000 };

describe('alargar', () => {
  it('suma al tiempo que falta', () => {
    expect(alargar(activo, 15, 90_000)).toMatchObject({ fin: 115_000, segundos: 75 });
  });

  it('si ya se había cumplido, cuenta desde ahora', () => {
    expect(alargar(activo, 15, 130_000)).toMatchObject({ fin: 145_000, segundos: 15 });
  });
});
