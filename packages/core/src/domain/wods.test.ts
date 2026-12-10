import { describe, expect, it } from 'vitest';
import type { Bloque, SesionCrossfit } from './crossfit';
import { wods } from './wods';

function bloque(nombre: string, formato: Bloque['formato'] = 'for_time'): Bloque {
  return {
    formato,
    buyIn: [],
    ejercicios: [{ nombre, cantidad: [50], medida: 'reps', unidadPeso: 'lb' }],
    buyOut: [],
  };
}

function sesion(fecha: string, bloques: Bloque[], nombre?: string): SesionCrossfit {
  return { id: fecha, fecha, personas: 1, bloques, ...(nombre ? { nombre } : {}) };
}

describe('wods', () => {
  it('junta las veces que se hizo el mismo WOD, la más reciente primero', () => {
    const lista = wods([
      sesion('2026-11-04', [bloque('Push-up')]),
      sesion('2026-11-20', [bloque('Push-up')]),
      sesion('2026-11-10', [bloque('Air squat')]),
    ]);
    expect(lista.map((w) => w.intentos.map((i) => i.sesion.fecha))).toEqual([
      ['2026-11-20', '2026-11-04'],
      ['2026-11-10'],
    ]);
  });

  it('no cuenta la fuerza como WOD', () => {
    expect(wods([sesion('2026-11-04', [bloque('Deadlift', 'fuerza')])])).toEqual([]);
  });

  it('conserva el nombre aunque la última vez no se haya anotado', () => {
    const [wod] = wods([
      sesion('2026-11-04', [bloque('Push-up')], 'Reto'),
      sesion('2026-11-20', [bloque('Push-up')]),
    ]);
    expect(wod?.nombre).toBe('Reto');
  });

  it('el nombre de una sesión de fuerza y WOD es del WOD', () => {
    const [wod] = wods([
      sesion('2026-11-04', [bloque('Deadlift', 'fuerza'), bloque('Push-up')], 'Reto'),
    ]);
    expect(wod?.nombre).toBe('Reto');
  });

  it('el nombre de una sesión con dos WODs no es de ninguno', () => {
    const lista = wods([sesion('2026-11-04', [bloque('Push-up'), bloque('Air squat')], 'Mix')]);
    expect(lista.map((w) => w.nombre)).toEqual([undefined, undefined]);
  });
});
