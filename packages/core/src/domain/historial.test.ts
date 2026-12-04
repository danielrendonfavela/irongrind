import { describe, expect, it } from 'vitest';
import { sesion } from '../pruebas/fabricas';
import { claveEjercicio, sesionPorDefecto, ultimaVez } from './historial';
import { alternarAlternativa, alternarSerieHecha, editarSerie, terminar } from './registro';
import type { Sesion } from './sesion';

const AHORA = new Date('2026-12-04T01:30:00.000Z');

function conMarcas(s: Sesion, id: string, indices: number[]): Sesion {
  let registro = s.registro;
  for (const i of indices) registro = alternarSerieHecha(registro, id, i, AHORA);
  return { ...s, registro };
}

describe('claveEjercicio', () => {
  it('ignora mayúsculas, acentos y signos', () => {
    expect(claveEjercicio('Jalón al pecho (agarre neutro)')).toBe(
      claveEjercicio('jalon al pecho - agarre neutro'),
    );
  });
});

describe('ultimaVez', () => {
  const actual = sesion('hoy', { fecha: '2026-12-10' });

  it('devuelve las series efectivas hechas en la sesión anterior más reciente', () => {
    const vieja = conMarcas(sesion('vieja', { fecha: '2026-11-22' }), 'a', [1]);
    let reciente = conMarcas(sesion('reciente', { fecha: '2026-12-03' }), 'a', [0, 1, 2]);
    reciente = { ...reciente, registro: editarSerie(reciente.registro, 'a', 2, { rir: 3 }) };

    expect(
      ultimaVez([vieja, reciente, actual], actual, 'Peso muerto rumano con mancuernas'),
    ).toEqual({
      fecha: '2026-12-03',
      medida: 'reps',
      series: [
        { peso: 40, unidad: 'lb', cantidad: 10, rir: null },
        { peso: 45, unidad: 'lb', cantidad: 10, rir: 3 },
      ],
    });
  });

  it('ignora sesiones posteriores y sesiones donde no se hizo ninguna serie', () => {
    const futura = conMarcas(sesion('futura', { fecha: '2026-12-20' }), 'a', [1]);
    const sinHacer = sesion('sin-hacer', { fecha: '2026-12-05' });
    expect(ultimaVez([futura, sinHacer, actual], actual, 'Peso muerto rumano con mancuernas')).toBe(
      null,
    );
  });

  it('del mismo día solo cuenta una sesión que empezó antes que la actual', () => {
    const empezada = (s: Sesion, hora: string): Sesion => ({
      ...s,
      registro: { ...s.registro, inicio: `2026-12-10T${hora}:00.000Z` },
    });
    const manana = conMarcas(
      empezada(sesion('manana', { fecha: '2026-12-10' }), '08:00'),
      'a',
      [1],
    );
    const tarde = conMarcas(empezada(sesion('tarde', { fecha: '2026-12-10' }), '18:00'), 'a', [1]);
    const actualManana = empezada(actual, '09:00');
    const nombre = 'Peso muerto rumano con mancuernas';
    expect(ultimaVez([manana, tarde], actualManana, nombre)?.fecha).toBe('2026-12-10');
    expect(ultimaVez([tarde], actualManana, nombre)).toBeNull();
  });

  it('cuenta la alternativa con su propio nombre', () => {
    let anterior = sesion('anterior', { fecha: '2026-12-01' });
    anterior = { ...anterior, registro: alternarAlternativa(anterior.registro, 'b') };
    anterior = conMarcas(anterior, 'b', [0]);
    expect(ultimaVez([anterior], actual, 'Dominadas asistidas')?.fecha).toBe('2026-12-01');
    expect(ultimaVez([anterior], actual, 'Jalón al pecho')).toBeNull();
  });
});

describe('sesionPorDefecto', () => {
  const terminada = (s: Sesion): Sesion => ({ ...s, registro: terminar(s.registro, AHORA) });

  it('prefiere la sesión de hoy sin terminar', () => {
    const pendienteVieja = sesion('vieja', { fecha: '2026-12-01' });
    const deHoy = sesion('hoy', { fecha: '2026-12-04' });
    expect(sesionPorDefecto([pendienteVieja, deHoy], '2026-12-04')?.id).toBe('hoy');
  });

  it('si la de hoy ya terminó, abre la pendiente más reciente', () => {
    const pendiente = sesion('pendiente', { fecha: '2026-12-02' });
    const deHoy = terminada(sesion('hoy', { fecha: '2026-12-04' }));
    const futura = sesion('futura', { fecha: '2026-12-08' });
    expect(sesionPorDefecto([pendiente, deHoy, futura], '2026-12-04')?.id).toBe('pendiente');
  });

  it('sin pendientes, abre la de hoy aunque esté terminada', () => {
    const vieja = terminada(sesion('vieja', { fecha: '2026-12-01' }));
    const deHoy = terminada(sesion('hoy', { fecha: '2026-12-04' }));
    expect(sesionPorDefecto([vieja, deHoy], '2026-12-04')?.id).toBe('hoy');
  });

  it('sin sesiones devuelve null', () => {
    expect(sesionPorDefecto([], '2026-12-04')).toBeNull();
  });
});
