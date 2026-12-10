import { describe, expect, it } from 'vitest';
import { CATALOGO, nombreDeCatalogo } from './catalogo';
import { claveEjercicio } from './historial';

describe('catálogo de ejercicios', () => {
  it('no repite ejercicios', () => {
    const claves = CATALOGO.map((e) => claveEjercicio(e.nombre));
    expect(new Set(claves).size).toBe(claves.length);
  });

  it('reconoce plurales y otras formas de escribir un ejercicio', () => {
    expect(nombreDeCatalogo('pull ups')).toBe('Pull-up');
    expect(nombreDeCatalogo('PUSH PRESSES')).toBe('Push press');
    expect(nombreDeCatalogo('toes to bar')).toBe('Toes-to-bar');
  });

  it('deja como llegó un ejercicio que no conoce', () => {
    expect(nombreDeCatalogo('Clean complex')).toBe('Clean complex');
  });
});
