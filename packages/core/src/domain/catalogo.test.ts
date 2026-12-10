import { describe, expect, it } from 'vitest';
import { buscarEnCatalogo, CATALOGO, comoSeAnota, nombreDeCatalogo } from './catalogo';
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

describe('anotar un ejercicio a mano', () => {
  it('al escribir "push" salen primero los que empiezan así', () => {
    expect(buscarEnCatalogo('push').slice(0, 3)).toEqual(['Push jerk', 'Push press', 'Push-up']);
  });

  it('sin nada escrito no sugiere', () => {
    expect(buscarEnCatalogo('  ')).toEqual([]);
  });

  it('correr se cuenta en distancia y remar también en calorías', () => {
    expect(comoSeAnota('Run')).toEqual({ medidas: ['m', 'km', 'mi', 'ft', 'yd'], conPeso: false });
    expect(comoSeAnota('Row').medidas).toContain('cal');
  });

  it('los de peso piden peso y uno desconocido se cuenta en reps', () => {
    expect(comoSeAnota('Deadlift').conPeso).toBe(true);
    expect(comoSeAnota('Salto raro')).toEqual({ medidas: ['reps'], conPeso: false });
  });
});
