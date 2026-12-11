import { prepararCrossfit } from '@irongrind/core';
import { describe, expect, it } from 'vitest';
import {
  bloqueVacio,
  con,
  conFormato,
  leerLista,
  limpiar,
  movimientoVacio,
  workoutVacio,
} from './borrador';

const burpee = { nombre: 'burpees', cantidad: [50], medida: 'reps', unidadPeso: 'lb' } as const;

describe('anotar un workout a mano', () => {
  it('los renglones sin nombre no se guardan', () => {
    const borrador = workoutVacio('2026-12-10');
    borrador.bloques = [
      {
        ...bloqueVacio(),
        ejercicios: [
          { ...burpee, cantidad: [50], escalado: [{ ...burpee, nombre: ' ', cantidad: [25] }] },
          { nombre: '', medida: 'reps', unidadPeso: 'lb' },
        ],
        resultado: {},
      },
    ];

    expect(prepararCrossfit(limpiar(borrador))).toMatchObject({
      ok: true,
      valor: { bloques: [{ ejercicios: [{ nombre: 'Burpee', cantidad: [50] }] }] },
    });
    expect(limpiar(borrador).bloques[0]).not.toHaveProperty('resultado');
    expect(limpiar(borrador).bloques[0]?.ejercicios[0]).not.toHaveProperty('escalado');
  });

  it('un set sin tiempo no impide guardar', () => {
    const borrador = workoutVacio('2026-12-10');
    borrador.bloques = [
      { ...bloqueVacio('intervalos'), ejercicios: [{ ...burpee, cantidad: [10] }] },
    ].map((b) => ({ ...b, resultado: { tiemposPorSetSeg: [0, 95] } }));

    expect(prepararCrossfit(limpiar(borrador))).toMatchObject({
      ok: true,
      valor: { bloques: [{ resultado: { tiemposPorSetSeg: [95] } }] },
    });
  });

  it('un bloque sin ningún ejercicio no se puede guardar', () => {
    expect(prepararCrossfit(limpiar(workoutVacio('2026-12-10'))).ok).toBe(false);
  });

  it('al cambiar de formato se conservan los ejercicios pero no los ajustes', () => {
    const forTime = { ...bloqueVacio(), timeCapSeg: 600, resultado: { tiempoSeg: 500 } };
    expect(conFormato(forTime, 'amrap')).toEqual(bloqueVacio('amrap'));
  });

  it('un campo que se borra desaparece', () => {
    expect(con({ ...bloqueVacio(), timeCapSeg: 600 }, 'timeCapSeg', undefined)).toEqual(
      bloqueVacio(),
    );
  });

  it('lee esquemas de reps y decimales con coma', () => {
    expect(leerLista('21-15-9')).toEqual([21, 15, 9]);
    expect(leerLista('22,5')).toEqual([22.5]);
    expect(leerLista('')).toBeUndefined();
  });
});

describe('rondas con ejercicios distintos', () => {
  const burpee = { ...movimientoVacio(), nombre: 'Burpee', ronda: 3 };
  const limpio = (rondas: number) =>
    limpiar({
      ...workoutVacio('2026-12-10'),
      bloques: [
        {
          ...bloqueVacio(),
          rondas,
          ejercicios: [burpee],
          resultado: { repsPorRonda: [0, 0, 14] },
        },
      ],
    }).bloques[0];

  it('guarda en qué ronda va cada ejercicio y las reps', () => {
    expect(limpio(3)?.ejercicios[0]?.ronda).toBe(3);
    expect(limpio(3)?.resultado?.repsPorRonda).toEqual([0, 0, 14]);
  });

  it('corregir un workout largo no le quita las rondas', () => {
    expect(limpio(12)?.ejercicios[0]?.ronda).toBe(3);
  });

  it('al quitar rondas, el ejercicio pasa a ir en todas y sus reps se descartan', () => {
    expect(limpio(2)?.ejercicios[0]?.ronda).toBeUndefined();
    expect(limpio(2)?.resultado).toBeUndefined();
  });
});

describe('rest entre bloques', () => {
  const conRest = { ...bloqueVacio(), descansoDespuesSeg: 180 };

  it('se conserva al cambiar de formato', () => {
    expect(conFormato(conRest, 'amrap').descansoDespuesSeg).toBe(180);
  });

  it('el último bloque no lo guarda', () => {
    const { bloques } = limpiar({ ...workoutVacio('2026-12-10'), bloques: [conRest, conRest] });
    expect(bloques.map((b) => b.descansoDespuesSeg)).toEqual([180, undefined]);
  });
});
