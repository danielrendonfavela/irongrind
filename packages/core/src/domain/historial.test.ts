import { describe, expect, it } from 'vitest';
import { sesion } from '../pruebas/fabricas';
import {
  claveEjercicio,
  maximoPrevio,
  seriesPrevias,
  sesionPorDefecto,
  ultimaVez,
} from './historial';
import { alternarAlternativa, alternarSerieHecha, terminar } from './registro';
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
  const nombre = 'Peso muerto rumano con mancuernas';

  it('es la serie más pesada de la sesión más reciente en que se hizo', () => {
    const vieja = conMarcas(sesion('vieja', { fecha: '2026-11-22' }), 'a', [2]);
    const reciente = conMarcas(sesion('reciente', { fecha: '2026-12-03' }), 'a', [0, 1, 2]);
    const sinHacer = sesion('planeada', { fecha: '2026-12-08' });

    expect(ultimaVez([vieja, sinHacer, reciente], nombre)).toMatchObject({
      fecha: '2026-12-03',
      peso: 45,
      cantidad: 10,
    });
  });

  it('no hay si nunca se ha hecho', () => {
    expect(ultimaVez([sesion('s', {})], nombre)).toBeNull();
  });
});

describe('seriesPrevias', () => {
  const actual = sesion('hoy', { fecha: '2026-12-10' });
  const nombre = 'Peso muerto rumano con mancuernas';

  it('junta las series efectivas de todas las sesiones anteriores', () => {
    const vieja = conMarcas(sesion('vieja', { fecha: '2026-11-22' }), 'a', [1]);
    const reciente = conMarcas(sesion('reciente', { fecha: '2026-12-03' }), 'a', [0, 1, 2]);

    // La aproximación (índice 0) no cuenta: quedan 1 de la vieja y 2 de la reciente.
    expect(seriesPrevias([vieja, reciente, actual], actual, nombre)).toEqual([
      { peso: 40, unidad: 'lb', cantidad: 10, rir: null },
      { peso: 40, unidad: 'lb', cantidad: 10, rir: null },
      { peso: 45, unidad: 'lb', cantidad: 10, rir: null },
    ]);
  });

  it('ignora sesiones posteriores y series sin marcar como hechas', () => {
    const futura = conMarcas(sesion('futura', { fecha: '2026-12-20' }), 'a', [1]);
    const sinHacer = sesion('sin-hacer', { fecha: '2026-12-05' });
    expect(seriesPrevias([futura, sinHacer, actual], actual, nombre)).toEqual([]);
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
    expect(seriesPrevias([manana, tarde], actualManana, nombre)).toHaveLength(1);
    expect(seriesPrevias([tarde], actualManana, nombre)).toEqual([]);
  });

  it('cuenta la alternativa con su propio nombre', () => {
    let anterior = sesion('anterior', { fecha: '2026-12-01' });
    anterior = { ...anterior, registro: alternarAlternativa(anterior.registro, 'b') };
    anterior = conMarcas(anterior, 'b', [0]);
    expect(seriesPrevias([anterior], actual, 'Dominadas asistidas')).toHaveLength(1);
    expect(seriesPrevias([anterior], actual, 'Jalón al pecho')).toEqual([]);
  });
});

describe('maximoPrevio', () => {
  const hecho = (peso: number | null, cantidad: number, unidad: 'lb' | 'kg' = 'lb') => ({
    peso,
    unidad,
    cantidad,
    rir: null,
  });
  // 30×8, 30×8 y 30×10
  const previas = [hecho(30, 8), hecho(30, 8), hecho(30, 10)];

  it('es lo más que se hizo con ese peso', () => {
    expect(maximoPrevio(previas, { peso: 30, unidad: 'lb', cantidad: 8 })).toBe(10);
  });

  it('no sale si el renglón pide más de lo que se ha hecho', () => {
    expect(maximoPrevio(previas, { peso: 30, unidad: 'lb', cantidad: 12 })).toBeNull();
  });

  it('no sale con un peso que nunca se levantó', () => {
    expect(maximoPrevio(previas, { peso: 35, unidad: 'lb', cantidad: 8 })).toBeNull();
  });

  it('compara el peso aunque se haya registrado en otra unidad', () => {
    expect(maximoPrevio(previas, { peso: 13.6, unidad: 'kg', cantidad: 8 })).toBe(10);
  });

  it('con la cantidad vacía muestra lo más que se hizo con ese peso', () => {
    expect(maximoPrevio(previas, { peso: 30, unidad: 'lb', cantidad: null })).toBe(10);
  });

  it('sin peso (peso corporal) compara solo con series sin peso', () => {
    const dominadas = [hecho(null, 6), hecho(null, 8), hecho(10, 12)];
    expect(maximoPrevio(dominadas, { peso: null, unidad: 'lb', cantidad: 6 })).toBe(8);
  });

  it('sin historial no hay récord', () => {
    expect(maximoPrevio([], { peso: 30, unidad: 'lb', cantidad: 8 })).toBeNull();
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
