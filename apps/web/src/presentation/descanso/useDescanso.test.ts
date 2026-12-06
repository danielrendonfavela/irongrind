import { describe, expect, it } from 'vitest';
import { alargar, pausarDescanso, reanudarDescanso } from './useDescanso';

const activo = { segundos: 60, siguiente: 'serie 2', cambiaEjercicio: false, fin: 100_000 };

describe('alargar', () => {
  it('suma al tiempo que falta', () => {
    expect(alargar(activo, 15, 90_000)).toMatchObject({ fin: 115_000, segundos: 75 });
  });

  it('si ya se había cumplido, cuenta desde ahora', () => {
    expect(alargar(activo, 15, 130_000)).toMatchObject({ fin: 145_000, segundos: 15 });
  });
});

describe('pausa del descanso', () => {
  it('al reanudar sigue faltando lo mismo que faltaba al pausar', () => {
    const pausado = pausarDescanso(activo, 40_000);
    const corriendo = reanudarDescanso(pausado, 100_000);
    expect(corriendo.pausadoEn).toBeUndefined();
    expect(corriendo.fin - 100_000).toBe(activo.fin - 40_000);
  });

  it('pausar dos veces o reanudar sin pausa no cambia nada', () => {
    const pausado = pausarDescanso(activo, 40_000);
    expect(pausarDescanso(pausado, 50_000)).toBe(pausado);
    expect(reanudarDescanso(activo, 50_000)).toBe(activo);
  });
});
