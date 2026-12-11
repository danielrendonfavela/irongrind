import type { Bloque } from '@irongrind/core';
import { describe, expect, it } from 'vitest';
import {
  ajustes,
  restDelBloque,
  cantidad,
  datosDeResultado,
  notasDeResultado,
  pesos,
} from './textos';

const burpee = { nombre: 'Burpee', medida: 'reps', unidadPeso: 'lb' } as const;
const bloqueCrossfit = (cambios: Partial<Bloque>): Bloque => ({
  formato: 'for_time',
  buyIn: [],
  ejercicios: [burpee],
  buyOut: [],
  ...cambios,
});

describe('formato de un bloque', () => {
  it('separa el formato de cada ajuste', () => {
    const emom = bloqueCrossfit({ formato: 'emom', cadaSeg: 60, duracionSeg: 600 });
    expect(ajustes(emom)).toEqual(['EMOM', 'Cada 1 min', '10 min']);
  });

  it('prefiere el esquema a contar las rondas', () => {
    expect(ajustes(bloqueCrossfit({ esquema: [21, 15, 9], rondas: 3 }))).toEqual([
      'For time',
      'Rondas 21-15-9',
    ]);
  });

  it('llama sets a las rondas de los intervalos', () => {
    const intervalos = bloqueCrossfit({ formato: 'intervalos', rondas: 5, descansoSeg: 90 });
    expect(ajustes(intervalos)).toEqual(['Intervalos', '5 sets']);
    expect(restDelBloque(intervalos)).toBe('Rest 1:30 min entre sets');
  });
});

describe('un movimiento', () => {
  it('sin cantidad propia sigue el esquema del bloque', () => {
    expect(cantidad(burpee, [9, 7, 5])).toBe('9-7-5 reps');
    expect(cantidad({ ...burpee, cantidad: [1] }, [9, 7, 5])).toBe('1 rep');
    expect(cantidad(burpee)).toBe('');
  });

  it('muestra todos los pesos cuando se fue subiendo', () => {
    expect(pesos({ ...burpee, peso: [65, 75, 85] })).toBe('65 · 75 · 85 lb');
  });
});

describe('un resultado', () => {
  it('junta las rondas con las reps extra', () => {
    expect(datosDeResultado({ rondas: 3, reps: 70 })).toEqual([
      { etiqueta: 'Tus rondas', valor: '3 rondas + 70 reps' },
    ]);
  });

  it('sin rondas, las reps son el total', () => {
    expect(datosDeResultado({ reps: 120 })).toEqual([{ etiqueta: 'Reps totales', valor: '120' }]);
  });

  it('avisa que el tiempo es aproximado', () => {
    expect(notasDeResultado({ tiempoSeg: 600, aproximado: true })).toEqual(['Aproximado']);
  });

  it('pasado el cap sin medirlo, el tiempo es "+" el cap', () => {
    const resultado = { tiempoSeg: 1500, aproximado: true, pasadoDelCap: true };
    expect(datosDeResultado(resultado, 1320)).toEqual([
      { etiqueta: 'Tu tiempo', valor: '+22 min' },
    ]);
    expect(notasDeResultado(resultado, 1320)).toEqual(['Cap: 22 min']);
  });
});
