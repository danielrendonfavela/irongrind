import { describe, expect, it } from 'vitest';
import { sesion } from '../pruebas/fabricas';
import {
  agregarSerie,
  alternarPaso,
  alternarSerieHecha,
  anotarCierre,
  editarSerie,
  obtenerRegistroEjercicio,
  quitarSerie,
  reabrir,
  terminar,
} from './registro';

const AHORA = new Date('2026-12-04T01:30:00.000Z');
const DESPUES = new Date('2026-12-04T02:00:00.000Z');

describe('crearRegistro', () => {
  it('cada serie arranca con el peso, las reps y la unidad del plan, sin marcar', () => {
    const { registro } = sesion();
    expect(registro.ejercicios.a?.series[1]).toEqual({
      aproximacion: false,
      extra: false,
      peso: 40,
      unidad: 'lb',
      cantidad: 10,
      rir: null,
      hecha: false,
    });
    expect(registro.calentamiento).toEqual([false, false]);
    expect(registro.inicio).toBeUndefined();
  });
});

describe('alternarSerieHecha', () => {
  it('marcar la primera serie inicia la sesión y anota la hora', () => {
    const r = alternarSerieHecha(sesion().registro, 'a', 0, AHORA);
    expect(r.inicio).toBe(AHORA.toISOString());
    expect(r.ejercicios.a?.series[0]).toMatchObject({ hecha: true, hora: AHORA.toISOString() });
  });

  it('marcar una serie más tarde no cambia el inicio', () => {
    const r1 = alternarSerieHecha(sesion().registro, 'a', 0, AHORA);
    const r2 = alternarSerieHecha(r1, 'a', 1, DESPUES);
    expect(r2.inicio).toBe(AHORA.toISOString());
  });

  it('desmarcar quita la hora pero no el inicio', () => {
    const marcado = alternarSerieHecha(sesion().registro, 'a', 0, AHORA);
    const desmarcado = alternarSerieHecha(marcado, 'a', 0, DESPUES);
    expect(desmarcado.ejercicios.a?.series[0]).not.toHaveProperty('hora');
    expect(desmarcado.ejercicios.a?.series[0]?.hecha).toBe(false);
    expect(desmarcado.inicio).toBe(AHORA.toISOString());
  });

  it('no modifica el registro original', () => {
    const original = sesion().registro;
    alternarSerieHecha(original, 'a', 0, AHORA);
    expect(original.ejercicios.a?.series[0]?.hecha).toBe(false);
  });

  it('falla si la serie no existe', () => {
    expect(() => alternarSerieHecha(sesion().registro, 'a', 9, AHORA)).toThrow();
  });
});

describe('editarSerie', () => {
  it('cambia solo los campos indicados', () => {
    const r = editarSerie(sesion().registro, 'a', 1, { peso: 42.5, unidad: 'lb', rir: 4 });
    expect(r.ejercicios.a?.series[1]).toMatchObject({ peso: 42.5, cantidad: 10, rir: 4 });
  });
});

describe('agregarSerie y quitarSerie', () => {
  it('la serie agregada copia la carga de la última y queda marcada como extra', () => {
    const r = agregarSerie(sesion().registro, 'a');
    expect(r.ejercicios.a?.series.at(-1)).toMatchObject({
      peso: 45,
      cantidad: 10,
      extra: true,
      aproximacion: false,
      hecha: false,
    });
  });

  it('quitar elimina la última serie pendiente, no una ya hecha', () => {
    let r = sesion().registro;
    r = alternarSerieHecha(r, 'a', 2, AHORA);
    r = quitarSerie(r, 'a');
    const series = obtenerRegistroEjercicio(r, 'a').series;
    expect(series).toHaveLength(2);
    expect(series[1]?.hecha).toBe(true);
  });

  it('nunca deja un ejercicio sin series', () => {
    let r = sesion().registro;
    for (let i = 0; i < 5; i++) r = quitarSerie(r, 'b');
    expect(r.ejercicios.b?.series).toHaveLength(1);
  });
});

describe('terminar y reabrir', () => {
  it('terminar sin haber empezado usa el mismo momento como inicio', () => {
    const r = terminar(sesion().registro, AHORA);
    expect(r.inicio).toBe(AHORA.toISOString());
    expect(r.fin).toBe(AHORA.toISOString());
  });

  it('reabrir quita el fin y conserva el inicio', () => {
    const r = reabrir(terminar(sesion().registro, AHORA));
    expect(r).not.toHaveProperty('fin');
    expect(r.inicio).toBe(AHORA.toISOString());
  });
});

describe('anotarCierre', () => {
  it('null borra el RPE o la energía elegidos; omitirlos los conserva', () => {
    const conRpe = anotarCierre(sesion().registro, { rpe: 8, energia: 'Alta' });
    const sinRpe = anotarCierre(conRpe, { rpe: null, notas: 'Gimnasio lleno' });
    expect(sinRpe).not.toHaveProperty('rpe');
    expect(sinRpe.energia).toBe('Alta');
    expect(sinRpe.notas).toBe('Gimnasio lleno');
  });
});

describe('alternarPaso', () => {
  it('marca un paso del calentamiento sin tocar los demás', () => {
    const r = alternarPaso(sesion().registro, 'calentamiento', 1);
    expect(r.calentamiento).toEqual([false, true]);
  });
});
