import { describe, expect, it } from 'vitest';
import { esGestoDeRegreso } from './gestoRegreso';

describe('regresar con el dedo', () => {
  it('desde el borde izquierdo hacia la derecha regresa', () => {
    expect(esGestoDeRegreso({ x: 8, y: 400 }, { x: 150, y: 420 })).toBe(true);
  });

  it('empezando lejos del borde no hace nada', () => {
    expect(esGestoDeRegreso({ x: 120, y: 400 }, { x: 300, y: 400 })).toBe(false);
  });

  it('un scroll vertical que se desvía no cuenta', () => {
    expect(esGestoDeRegreso({ x: 8, y: 600 }, { x: 90, y: 300 })).toBe(false);
  });

  it('un toque o un recorrido corto no cuentan', () => {
    expect(esGestoDeRegreso({ x: 8, y: 400 }, { x: 30, y: 400 })).toBe(false);
  });

  it('hacia la izquierda no cuenta', () => {
    expect(esGestoDeRegreso({ x: 28, y: 400 }, { x: 0, y: 400 })).toBe(false);
  });
});
