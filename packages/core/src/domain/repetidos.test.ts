import { describe, expect, it } from 'vitest';
import { bloqueCrossfit, crossfit } from '../pruebas/fabricas';
import { firmaBloque, otrasVeces } from './repetidos';

const barbara = bloqueCrossfit({
  formato: 'intervalos',
  rondas: 5,
  ejercicios: [
    { nombre: 'Pull-up', cantidad: [20], medida: 'reps', unidadPeso: 'lb' },
    { nombre: 'Push-up', cantidad: [30], medida: 'reps', unidadPeso: 'lb' },
  ],
});

describe('reconocer un workout repetido', () => {
  it('es el mismo aunque cambien el orden, la forma de escribirlo, el peso o el escalado', () => {
    const otra = bloqueCrossfit({
      formato: 'intervalos',
      rondas: 5,
      timeCapSeg: 1800,
      ejercicios: [
        { nombre: 'push ups', cantidad: [30], medida: 'reps', unidadPeso: 'lb', peso: [20] },
        {
          nombre: 'Pull-up',
          cantidad: [20],
          medida: 'reps',
          unidadPeso: 'lb',
          escalado: [{ nombre: 'Ring row', cantidad: [20], medida: 'reps', unidadPeso: 'lb' }],
        },
      ],
    });
    expect(firmaBloque(otra)).toBe(firmaBloque(barbara));
  });

  it('no es el mismo si cambian las cantidades, las rondas o el formato', () => {
    const [primero, segundo] = barbara.ejercicios;
    if (!primero || !segundo) throw new Error('faltan ejercicios');
    for (const distinto of [
      { ...barbara, rondas: 3 },
      { ...barbara, formato: 'for_time' as const },
      { ...barbara, ejercicios: [{ ...primero, cantidad: [10] }, segundo] },
    ]) {
      expect(firmaBloque(distinto)).not.toBe(firmaBloque(barbara));
    }
  });

  it('no es el mismo si un ejercicio cambia de ronda', () => {
    const base = { medida: 'reps' as const, unidadPeso: 'lb' as const };
    const enOrden = (primera: string, segunda: string) =>
      bloqueCrossfit({
        rondas: 2,
        ejercicios: [
          { ...base, nombre: primera, ronda: 1 },
          { ...base, nombre: segunda, ronda: 2 },
        ],
      });
    expect(firmaBloque(enOrden('Snatch', 'Burpee'))).not.toBe(
      firmaBloque(enOrden('Burpee', 'Snatch')),
    );
  });

  it('un 21-15-9 es igual escrito en el bloque o en cada ejercicio', () => {
    const movimiento = { nombre: 'Thruster', medida: 'reps' as const, unidadPeso: 'lb' as const };
    const enElBloque = bloqueCrossfit({ esquema: [21, 15, 9], ejercicios: [movimiento] });
    const enElEjercicio = bloqueCrossfit({
      ejercicios: [{ ...movimiento, cantidad: [21, 15, 9] }],
    });
    expect(firmaBloque(enElBloque)).toBe(firmaBloque(enElEjercicio));
  });

  it('un EMOM de 10 minutos no es el mismo que uno de 20', () => {
    const emom = (duracionSeg: number) => bloqueCrossfit({ formato: 'emom', duracionSeg });
    expect(firmaBloque(emom(600))).not.toBe(firmaBloque(emom(1200)));
  });

  it('1 km y 1000 m son la misma distancia', () => {
    const correr = (cantidad: number, medida: 'm' | 'km') =>
      bloqueCrossfit({
        ejercicios: [{ nombre: 'Run', cantidad: [cantidad], medida, unidadPeso: 'lb' }],
      });
    expect(firmaBloque(correr(1, 'km'))).toBe(firmaBloque(correr(1000, 'm')));
  });

  it('encuentra las otras veces con su resultado, aunque el nombre sea otro', () => {
    const antes = crossfit('1', {
      fecha: '2026-11-18',
      nombre: 'Barbara',
      bloques: [{ ...barbara, resultado: { rondas: 3, reps: 70 } }],
    });
    const distinta = crossfit('2', { fecha: '2026-11-20' });
    const hoy = crossfit('3', { nombre: 'Sin nombre', bloques: [bloqueCrossfit(), barbara] });

    expect(otrasVeces([antes, distinta, hoy], hoy)).toContainEqual({
      bloque: 1,
      sesionId: '1',
      fecha: '2026-11-18',
      nombre: 'Barbara',
      resultado: { rondas: 3, reps: 70 },
      escalado: false,
    });
  });
});
