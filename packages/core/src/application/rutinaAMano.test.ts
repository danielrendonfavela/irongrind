import { describe, expect, it } from 'vitest';
import {
  conAproximacion,
  conOtraSerie,
  ejercicioBorrador,
  sinSerie,
  type EjercicioBorrador,
} from '../domain/armarRutina';
import { etiquetasSeries } from '../domain/siguientePaso';
import { sesionDesdeBorrador } from './rutinaAMano';

function sentadilla(): EjercicioBorrador {
  return {
    ...ejercicioBorrador(),
    nombre: 'back squat',
    series: [{ aproximacion: false, peso: 155, unidad: 'lb', cantidad: 6, rir: 2 }],
  };
}

const rutina = (...ejercicios: EjercicioBorrador[]) => ({
  fecha: '2026-12-10',
  titulo: '',
  ejercicios,
});

describe('armar un ejercicio', () => {
  it('"+ Serie" copia la carga de la anterior, sin su RIR', () => {
    expect(conOtraSerie(sentadilla()).series[1]).toMatchObject({
      peso: 155,
      cantidad: 6,
      rir: null,
    });
  });

  it('las de aproximación van antes de las efectivas', () => {
    const series = conAproximacion(conAproximacion(sentadilla())).series;
    expect(etiquetasSeries(series)).toEqual(['Ap1', 'Ap2', '1']);
  });

  it('siempre queda una serie efectiva', () => {
    const ejercicio = conAproximacion(sentadilla());
    expect(sinSerie(ejercicio, 1)).toBe(ejercicio);
    expect(sinSerie(ejercicio, 0).series).toHaveLength(1);
  });
});

describe('guardar la rutina', () => {
  it('arma el plan con el nombre del catálogo y deja el RIR anotado', () => {
    const resultado = sesionDesdeBorrador(rutina(sentadilla()));

    expect(resultado).toMatchObject({
      ok: true,
      valor: {
        plan: {
          titulo: 'Rutina de gym',
          ejercicios: [{ id: 'a', bloque: 'A', nombre: 'Back squat', medida: 'reps' }],
        },
        registro: { ejercicios: { a: { series: [{ rir: 2, hecha: false }] } } },
      },
    });
  });

  it('convierte el peso a la unidad en que se está viendo', () => {
    const enKilos = { ...sentadilla(), unidad: 'kg' as const };
    expect(sesionDesdeBorrador(rutina(enKilos))).toMatchObject({
      valor: { plan: { ejercicios: [{ unidad: 'kg', series: [{ peso: 70.3 }] }] } },
    });
  });

  it('una plancha se cuenta en segundos', () => {
    const plancha = { ...sentadilla(), nombre: 'Plank' };
    expect(sesionDesdeBorrador(rutina(plancha))).toMatchObject({
      valor: { plan: { ejercicios: [{ medida: 'segundos' }] } },
    });
  });

  it('ignora un ejercicio que se agregó y no se llenó', () => {
    const resultado = sesionDesdeBorrador(rutina(sentadilla(), ejercicioBorrador()));
    expect(resultado.ok && resultado.valor.plan.ejercicios).toHaveLength(1);
  });

  it('dice qué falta', () => {
    const sinReps = { ...ejercicioBorrador(), nombre: 'Deadlift' };
    expect(sesionDesdeBorrador(rutina(sinReps))).toEqual({
      ok: false,
      errores: ['En Deadlift faltan las reps.'],
    });
    expect(sesionDesdeBorrador(rutina(ejercicioBorrador()))).toEqual({
      ok: false,
      errores: ['Agrega al menos un ejercicio.'],
    });
  });
});
