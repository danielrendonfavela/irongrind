import { describe, expect, it } from 'vitest';
import { bloqueCrossfit, crossfit, sesion } from '../pruebas/fabricas';
import type { Movimiento } from './crossfit';
import { cargaAl, lifts, maximoDe, progreso, ultimoRecord, type Lift, type Marca } from './records';
import { alternarSerieHecha } from './registro';
import type { Sesion } from './sesion';

const AHORA = new Date('2026-12-04T01:00:00.000Z');

function hecha(s: Sesion, id: string, indices: number[]): Sesion {
  let registro = s.registro;
  for (const i of indices) registro = alternarSerieHecha(registro, id, i, AHORA);
  return { ...s, registro };
}

const barra = (nombre: string, peso: number[], cantidad: number[]): Movimiento => ({
  nombre,
  peso,
  cantidad,
  medida: 'reps',
  unidadPeso: 'lb',
});

const marca = (peso: number, reps: number, fecha = '2026-12-01'): Marca => ({ peso, reps, fecha });

describe('lifts', () => {
  it('junta el gym y el box en el mismo récord', () => {
    const gym = hecha(sesion('g'), 'b', [0]);
    const box = crossfit('c', {
      bloques: [bloqueCrossfit({ ejercicios: [barra('jalon al pecho', [60], [5])] })],
    });

    const jalon = lifts([gym], [box]).find((l) => l.clave === 'jalon al pecho');
    expect(jalon?.marcas.map((m) => m.peso)).toEqual([40, 60]);
  });

  it('una marca anotada a mano cuenta como las demás', () => {
    const aMano = {
      id: 'm1',
      nombre: 'jalon al pecho',
      fecha: '2026-12-05',
      peso: 100,
      unidad: 'lb' as const,
      reps: 1,
    };
    const [jalon] = lifts([], [], [aMano]);
    expect(maximoDe(jalon?.marcas ?? [])).toMatchObject({
      valor: 100,
      probado: true,
      marca: { aMano: 'm1' },
    });
  });

  it('las aproximaciones y lo no hecho no cuentan', () => {
    // La serie 0 del ejercicio "a" es de aproximación.
    expect(lifts([hecha(sesion('g'), 'a', [0])], [])).toEqual([]);
    expect(lifts([sesion('g')], [])).toEqual([]);
  });

  it('cada variante tiene su propio récord', () => {
    const box = crossfit('c', {
      bloques: [
        bloqueCrossfit({
          ejercicios: [barra('Snatch', [95], [3]), barra('Power snatch', [135], [3])],
        }),
      ],
    });
    expect(lifts([], [box]).map((l) => l.nombre)).toEqual(['Power snatch', 'Snatch']);
  });

  it('el peso de un complex cuenta solo para el complex', () => {
    const box = crossfit('c', {
      bloques: [
        bloqueCrossfit({
          formato: 'fuerza',
          ejercicios: [barra('Power clean', [135], [1]), barra('Front squat', [135], [2])],
          resultado: { mejorPeso: { peso: 155, unidad: 'lb' } },
        }),
      ],
    });
    expect(lifts([], [box])).toMatchObject([
      { nombre: 'Power clean + Front squat', marcas: [{ peso: 155, reps: 1 }] },
    ]);
  });

  it('dos ejercicios de fuerza con pesos distintos no son un complex', () => {
    const box = crossfit('c', {
      bloques: [
        bloqueCrossfit({
          formato: 'fuerza',
          ejercicios: [barra('Back squat', [185], [5]), barra('Bench press', [135], [5])],
        }),
      ],
    });
    expect(lifts([], [box]).map((l) => l.nombre)).toEqual(['Back squat', 'Bench press']);
  });

  it('cada peso de una subida es una serie, y lo escalado es lo que cuenta', () => {
    const box = crossfit('c', {
      bloques: [
        bloqueCrossfit({
          ejercicios: [
            { ...barra('Snatch', [135], [3]), escalado: [barra('Power snatch', [65, 75], [2])] },
          ],
        }),
      ],
    });
    expect(lifts([], [box])).toMatchObject([
      { nombre: 'Power snatch', marcas: [{ peso: 65 }, { peso: 75 }] },
    ]);
  });

  it('las mancuernas son por mano y un lastre no tiene porcentajes', () => {
    const box = crossfit('c', {
      bloques: [
        bloqueCrossfit({
          ejercicios: [barra('Dumbbell row', [50], [8]), barra('Pull-up', [25], [5])],
        }),
      ],
    });
    expect(lifts([], [box])).toMatchObject([
      { nombre: 'Dumbbell row', porMano: true, conPorcentajes: true },
      { nombre: 'Pull-up', porMano: false, conPorcentajes: false },
    ]);
  });
});

describe('máximo', () => {
  it('se estima de la mejor serie de 10 reps o menos', () => {
    // 295 × 6 estima 354; 200 × 15 no cuenta.
    expect(maximoDe([marca(275, 3), marca(295, 6), marca(200, 15)])).toMatchObject({
      valor: 355,
      probado: false,
      marca: { peso: 295 },
    });
  });

  it('un 1RM probado reemplaza al estimado', () => {
    expect(maximoDe([marca(295, 6), marca(335, 1)])).toMatchObject({ valor: 335, probado: true });
  });

  it('una rep suelta y ligera no es un 1RM si ya se movió más', () => {
    expect(maximoDe([marca(295, 6), marca(135, 1)])).toMatchObject({ valor: 355, probado: false });
  });

  it('no hay si todas las series son largas', () => {
    expect(maximoDe([marca(95, 21)])).toBeNull();
  });

  it('la carga de un porcentaje va en múltiplos de 5', () => {
    expect(cargaAl(355, 75)).toBe(265);
    expect(cargaAl(355, 110)).toBe(390);
  });

  it('el progreso tiene un punto por día, en orden', () => {
    const puntos = progreso([
      marca(250, 5, '2026-09-02'),
      marca(240, 5, '2026-08-12'),
      marca(200, 5, '2026-09-02'),
    ]);
    expect(puntos.map((p) => [p.fecha, p.valor])).toEqual([
      ['2026-08-12', 280],
      ['2026-09-02', 290],
    ]);
  });
});

describe('último récord', () => {
  const lift = (nombre: string, ...marcas: [string, number][]): Lift => ({
    clave: nombre,
    nombre,
    porMano: false,
    conPorcentajes: true,
    marcas: marcas.map(([fecha, peso]) => ({ fecha, peso, reps: 1 })),
  });

  it('es el más reciente que superó al anterior, con lo que subió', () => {
    const todos = [
      lift('Deadlift', ['2026-11-01', 300], ['2026-12-01', 315]),
      lift('Snatch', ['2026-11-01', 135], ['2026-11-20', 145]),
    ];
    expect(ultimoRecord(todos, '2026-11-10')).toMatchObject({
      lift: { nombre: 'Deadlift' },
      mejora: 15,
    });
  });

  it('no cuenta el primer registro, ni uno que no superó, ni uno viejo', () => {
    const todos = [
      lift('Nuevo', ['2026-12-01', 100]),
      lift('Igual', ['2026-11-01', 200], ['2026-12-01', 195]),
      lift('Viejo', ['2026-08-01', 100], ['2026-09-01', 120]),
    ];
    expect(ultimoRecord(todos, '2026-11-10')).toBeNull();
  });
});
