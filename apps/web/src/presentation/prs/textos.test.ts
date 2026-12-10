import { maximoDe } from '@irongrind/core';
import { describe, expect, it } from 'vitest';
import { efectoDe } from './textos';

const marca = (peso: number, reps: number) => ({ peso, reps, fecha: '2026-12-10' });
const efecto = (antes: [number, number][], peso: number, reps: number) => {
  const anteriores = antes.map(([p, r]) => marca(p, r));
  return efectoDe(
    maximoDe(anteriores),
    maximoDe([marca(peso, reps)]),
    maximoDe([...anteriores, marca(peso, reps)]),
  );
};

describe('al anotar un PR', () => {
  it('avisa si supera el récord', () => {
    expect(efecto([[295, 6]], 315, 6)).toEqual({
      titulo: 'Máximo estimado',
      valor: '380 lb',
      nota: 'Nuevo récord: antes 355 lb.',
    });
  });

  it('dice que el récord sigue si no lo supera', () => {
    expect(efecto([[295, 6]], 225, 5).nota).toBe('Tu récord sigue en 355 lb.');
  });

  it('con 1 rep es un 1RM probado, aunque quede por debajo del estimado', () => {
    expect(efecto([[295, 6]], 340, 1)).toEqual({
      titulo: '1RM probado',
      valor: '340 lb',
      nota: 'Reemplaza al estimado: tu récord pasa de 355 a 340 lb.',
    });
  });

  it('el primero de un levantamiento es el récord', () => {
    expect(efecto([], 135, 5).nota).toBe('Es tu primer récord de este levantamiento.');
  });

  it('con más de 10 reps no se calcula', () => {
    expect(efecto([], 95, 15).valor).toBe('—');
  });
});
