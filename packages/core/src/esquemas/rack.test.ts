import { describe, expect, it } from 'vitest';
import { estadoDeSesion } from '../domain/sesion';
import { sesionDesdeRack } from './rack';

/** Documento con las mañas reales de Rack: números como texto, "" para vacío, rir "4+". */
const documentoRack = {
  fecha: '2026-12-03',
  titulo: 'Bisagra, jalón vertical y prensa',
  objetivo: 'Regreso suave, todo a RIR 3.',
  duracion_est_min: 50,
  estado: 'completada',
  calentamiento: ['5 min de bici'],
  final: ['Estiramiento'],
  ejercicios: [
    {
      id: 'a',
      bloque: 'A',
      nombre: 'Peso muerto rumano con mancuernas',
      alternativa: 'Peso muerto rumano con barra',
      unidad: 'lb',
      por_mano: true,
      por_lado: false,
      descanso_s: 120,
      rir_obj: 3,
      peso_txt: '40–50 lb por mano',
      series: [
        { aprox: true, peso: 20, reps: 8 },
        { peso: 40, reps: 10 },
      ],
    },
    {
      id: 'b',
      bloque: 'B',
      nombre: 'Farmer carry',
      unidad: 'lb',
      por_mano: true,
      por_lado: false,
      descanso_s: 60,
      rir_obj: '2–3',
      series: [{ peso: 50, reps: 30 }],
    },
  ],
  registro: {
    inicio: '2026-12-04T01:11:50.663Z',
    fin: '2026-12-04T02:56:37.445Z',
    calentamiento: [true],
    final: [true],
    rpe_sesion: 7,
    ejercicios: {
      a: {
        alternativa: false,
        omitido: false,
        nota: 'Me pesa más el agarre.',
        sets: [
          {
            aprox: true,
            hecho: true,
            hora: '2026-12-04T01:46:50.195Z',
            peso: '19.8',
            reps: '8',
            rir: '4+',
          },
          { hecho: true, hora: '2026-12-04T01:51:15.672Z', peso: 40, reps: '10', rir: '' },
          { extra: true, hecho: false, peso: '', reps: '10', rir: '' },
        ],
      },
      b: {
        alternativa: false,
        omitido: true,
        nota: '',
        sets: [{ hecho: false, peso: 50, reps: '30', rir: '' }],
      },
    },
  },
};

describe('sesionDesdeRack', () => {
  const s = sesionDesdeRack('2026-12-03-1', documentoRack);

  it('conserva el id y traduce el plan a los nombres nuevos', () => {
    expect(s.id).toBe('2026-12-03-1');
    expect(s.plan.duracionEstimadaMin).toBe(50);
    expect(s.plan.cierre).toEqual(['Estiramiento']);
    expect(s.plan.ejercicios[0]).toMatchObject({
      porMano: true,
      descansoSeg: 120,
      rirObjetivo: '3',
      cargaTexto: '40–50 lb por mano',
    });
    expect(s.plan.ejercicios[1]?.rirObjetivo).toBe('2–3');
  });

  it('normaliza números escritos como texto y vacíos', () => {
    expect(s.registro.ejercicios.a?.series).toEqual([
      {
        aproximacion: true,
        extra: false,
        peso: 19.8,
        unidad: 'lb',
        cantidad: 8,
        rir: 4,
        hecha: true,
        hora: '2026-12-04T01:46:50.195Z',
      },
      {
        aproximacion: false,
        extra: false,
        peso: 40,
        unidad: 'lb',
        cantidad: 10,
        rir: null,
        hecha: true,
        hora: '2026-12-04T01:51:15.672Z',
      },
      {
        aproximacion: false,
        extra: true,
        peso: null,
        unidad: 'lb',
        cantidad: 10,
        rir: null,
        hecha: false,
      },
    ]);
  });

  it('conserva notas, omitidos y el cierre de la sesión', () => {
    expect(s.registro.ejercicios.a?.nota).toBe('Me pesa más el agarre.');
    expect(s.registro.ejercicios.b?.omitido).toBe(true);
    expect(s.registro.rpe).toBe(7);
    expect(estadoDeSesion(s.registro)).toBe('completada');
  });

  it('una sesión de Rack sin registro queda planeada, con el registro en blanco', () => {
    const { registro: _r, ...sinRegistro } = documentoRack;
    const planeada = sesionDesdeRack('x', sinRegistro);
    expect(estadoDeSesion(planeada.registro)).toBe('planeada');
    expect(planeada.registro.ejercicios.a?.series).toHaveLength(2);
  });

  it('toma el primer entero de las reps escritas como texto, como hacía Rack', () => {
    const conTexto = {
      ...documentoRack,
      registro: undefined,
      ejercicios: [{ ...documentoRack.ejercicios[1], series: [{ peso: 50, reps: '30 s' }] }],
    };
    expect(sesionDesdeRack('x', conTexto).plan.ejercicios[0]?.series[0]?.cantidad).toBe(30);
  });

  it('si las reps del plan no tienen número, falla diciendo dónde', () => {
    const sinNumero = {
      ...documentoRack,
      registro: undefined,
      ejercicios: [{ ...documentoRack.ejercicios[1], series: [{ peso: 50, reps: 'al fallo' }] }],
    };
    expect(() => sesionDesdeRack('x', sinNumero)).toThrow('Ejercicio "b", serie 1');
  });

  it('lanza un error si el documento no tiene la forma de Rack', () => {
    expect(() => sesionDesdeRack('x', { titulo: 'sin ejercicios' })).toThrow();
  });
});
