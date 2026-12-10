import { describe, expect, it } from 'vitest';
import { escala } from './escala';

describe('escala de la gráfica', () => {
  it('las líneas cubren todos los valores y son pocas', () => {
    for (const valores of [[280, 355], [135], [95, 100], [45, 400]]) {
      const { guias } = escala(valores);
      expect(guias.at(0)).toBeLessThanOrEqual(Math.min(...valores));
      expect(guias.at(-1)).toBeGreaterThanOrEqual(Math.max(...valores));
      expect(guias.length).toBeLessThanOrEqual(6);
    }
  });

  it('un solo punto queda al centro', () => {
    expect(escala([135]).x(0)).toBe(173);
  });
});
