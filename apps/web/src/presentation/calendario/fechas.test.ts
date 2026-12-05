import { describe, expect, it } from 'vitest';
import { casillasDelMes, lunesDe, mesDeSemana, semanasEntre, sumarMeses } from './fechas';

describe('fechas del calendario', () => {
  it('la semana empieza en lunes, también para un domingo', () => {
    expect(lunesDe('2026-01-15')).toBe('2026-01-12');
    expect(lunesDe('2026-01-18')).toBe('2026-01-12');
  });

  it('no se salta las semanas sin rutinas, ni al cambiar de año', () => {
    expect(semanasEntre(['2027-01-12', '2026-12-30'])).toEqual([
      '2026-12-28',
      '2027-01-04',
      '2027-01-11',
    ]);
    expect(semanasEntre([])).toEqual([]);
  });

  it('una semana partida es del mes donde cae su jueves', () => {
    expect(mesDeSemana('2026-12-28')).toBe('2026-12');
    expect(mesDeSemana('2026-03-30')).toBe('2026-04');
  });

  it('arma el mes con sus huecos hasta el día 1', () => {
    const casillas = casillasDelMes('2026-01');
    expect(casillas.slice(0, 4)).toEqual([null, null, null, '2026-01-01']);
    expect(casillas.at(-1)).toBe('2026-01-31');
  });

  it('pasa de un año a otro al sumar meses', () => {
    expect(sumarMeses('2026-12', 1)).toBe('2027-01');
    expect(sumarMeses('2026-01', -1)).toBe('2025-12');
  });
});
