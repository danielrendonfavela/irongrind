import { wods, type Bloque } from '@irongrind/core';
import { describe, expect, it } from 'vitest';
import { buscarWods, comoSeJuega, lineas, marcaDe, pizarra } from './wodTextos';

const bloque: Bloque = {
  formato: 'for_time',
  esquema: [21, 15, 9],
  buyIn: [{ nombre: 'Run', cantidad: [1], medida: 'mi', unidadPeso: 'lb' }],
  ejercicios: [{ nombre: 'Thruster', medida: 'reps', peso: [95], unidadPeso: 'lb' }],
  buyOut: [],
};

const lista = wods([
  { id: 'a', fecha: '2026-11-04', nombre: 'Frán', personas: 1, bloques: [bloque] },
]);

describe('textos de un WOD', () => {
  it('dice todo lo que pide, siguiendo el esquema', () => {
    expect(lineas(bloque)).toEqual(['Buy-in: 1 mi Run', '21-15-9 Thruster · 95 lb']);
  });

  it('si las rondas cambian, cada una dice todo lo que trae', () => {
    const base = { medida: 'reps' as const, unidadPeso: 'lb' as const };
    const porRondas: Bloque = {
      formato: 'intervalos',
      rondas: 2,
      descansoSeg: 120,
      buyIn: [],
      ejercicios: [
        { nombre: 'Run', cantidad: [800], medida: 'm', unidadPeso: 'lb' },
        { ...base, nombre: 'Snatch', ronda: 1 },
        { ...base, nombre: 'Burpee', ronda: 2 },
      ],
      buyOut: [],
    };
    expect(lineas(porRondas)).toEqual([
      'Ronda 1: 800 m Run + Snatch',
      'Rest 2 min',
      'Ronda 2: 800 m Run + Burpee',
    ]);
  });

  it('aclara hasta dónde se llegó si no se terminó', () => {
    expect(marcaDe({ ...bloque, resultado: { llegoHasta: 'ronda 2' } })).toBe('Hasta ronda 2');
    expect(marcaDe(bloque)).toBe('Sin resultado');
  });

  it('no presenta como exacto un tiempo aproximado', () => {
    const resultado = { tiempoSeg: 600, aproximado: true };
    expect(marcaDe({ ...bloque, resultado })).toBe('10:00 aprox.');
  });

  it('encuentra por nombre, sin importar acentos, o por ejercicio', () => {
    expect(buscarWods(lista, 'fran')).toHaveLength(1);
    expect(buscarWods(lista, 'thrus')).toHaveLength(1);
    expect(buscarWods(lista, 'deadlift')).toHaveLength(0);
  });
});

describe('el WOD como en la pizarra', () => {
  it('dice cómo se juega en una frase', () => {
    expect(comoSeJuega(bloque)).toBe('21-15-9 por tiempo');
  });

  it('separa el buy-in de lo demás', () => {
    expect(pizarra(bloque).map((p) => p.titulo)).toEqual(['Buy-in', 'Luego']);
  });

  it('si las rondas cambian, cada una sale completa y con el rest entre ellas', () => {
    const base = { medida: 'reps' as const, unidadPeso: 'lb' as const };
    const partes = pizarra({
      formato: 'intervalos',
      rondas: 2,
      descansoSeg: 120,
      buyIn: [],
      ejercicios: [
        { nombre: 'Run', cantidad: [800], medida: 'm', unidadPeso: 'lb' },
        { ...base, nombre: 'Snatch', ronda: 1 },
        { ...base, nombre: 'Burpee', ronda: 2 },
      ],
      buyOut: [],
    });
    expect(partes.map((p) => p.filas.map((f) => `${f.cuanto} ${f.que}`))).toEqual([
      ['800 m Run', 'máx. Snatch'],
      ['800 m Run', 'máx. Burpee'],
    ]);
    expect(partes.map((p) => p.rest)).toEqual(['Rest 2 min', undefined]);
  });
});
