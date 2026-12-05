import { describe, expect, it } from 'vitest';
import { sesion } from '../pruebas/fabricas';
import { alternarAlternativa, alternarOmitido, alternarSerieHecha } from './registro';
import type { Sesion } from './sesion';
import { descansoTras, etiquetasSeries } from './siguientePaso';

const AHORA = new Date('2026-12-04T01:30:00.000Z');

function marcarTodas(s: Sesion, id: string): Sesion {
  let registro = s.registro;
  registro.ejercicios[id]?.series.forEach((_, i) => {
    registro = alternarSerieHecha(registro, id, i, AHORA);
  });
  return { ...s, registro };
}

describe('etiquetasSeries', () => {
  it('numera aparte las aproximaciones y las series efectivas', () => {
    const series = sesion().registro.ejercicios.a?.series ?? [];
    expect(etiquetasSeries(series)).toEqual(['Ap1', '1', '2']);
  });
});

describe('descansoTras', () => {
  it('si quedan series, anuncia la siguiente serie del mismo ejercicio', () => {
    const s = sesion();
    const r = alternarSerieHecha(s.registro, 'a', 0, AHORA);
    expect(descansoTras({ ...s, registro: r }, 'a')).toEqual({
      segundos: 120,
      siguiente: 'Peso muerto rumano con mancuernas · serie 1',
      cambiaEjercicio: false,
    });
  });

  it('al terminar un ejercicio, anuncia el siguiente con el descanso del que terminó', () => {
    expect(descansoTras(marcarTodas(sesion(), 'a'), 'a')).toEqual({
      segundos: 120,
      siguiente: 'B. Jalón al pecho',
      cambiaEjercicio: true,
    });
  });

  it('salta los ejercicios omitidos y usa la alternativa si se eligió', () => {
    let s = marcarTodas(sesion(), 'a');
    s = { ...s, registro: alternarOmitido(s.registro, 'b') };
    expect(descansoTras(s, 'a')?.siguiente).toBe('C. Farmer carry');

    s = marcarTodas(sesion(), 'a');
    s = { ...s, registro: alternarAlternativa(s.registro, 'b') };
    expect(descansoTras(s, 'a')?.siguiente).toBe('B. Dominadas asistidas');
  });

  it('no hay descanso después de la última serie de la sesión', () => {
    expect(descansoTras(marcarTodas(sesion(), 'c'), 'c')).toBeNull();
  });
});
