import { describe, expect, it } from 'vitest';
import { ejercicio, plan, sesion } from '../pruebas/fabricas';
import { ajustarPlan } from './ajustar';
import { alternarPaso, alternarSerieHecha, anotarCierre, anotarEjercicio } from './registro';
import type { EjercicioPlan, Sesion } from './sesion';

/** A media sesión: una serie de A hecha con nota, calentamiento marcado y una nota general. */
function aMedias(): Sesion {
  const s = sesion('s1');
  let registro = alternarSerieHecha(s.registro, 'a', 1, new Date('2026-12-04T01:00:00Z'));
  registro = anotarEjercicio(registro, 'a', 'Agarre débil');
  registro = alternarPaso(registro, 'calentamiento', 1);
  registro = anotarCierre(registro, { notas: 'Gimnasio lleno' });
  return { ...s, registro };
}

/** El plan de prueba tiene exactamente tres ejercicios: A, B y C. */
const losTres = () => plan().ejercicios as [EjercicioPlan, EjercicioPlan, EjercicioPlan];

describe('ajustarPlan', () => {
  it('sustituir un ejercicio no toca lo hecho en los demás', () => {
    const original = aMedias();
    const [a, b] = losTres();
    const nuevo = plan({ ejercicios: [a, b, ejercicio('c', { nombre: 'Prensa de pierna' })] });
    const { registro, perdidos } = ajustarPlan(original, nuevo);
    expect(registro.ejercicios.a).toEqual(original.registro.ejercicios.a);
    expect(registro.ejercicios.c?.series.every((x) => !x.hecha)).toBe(true);
    expect(registro.inicio).toBe(original.registro.inicio);
    expect(registro.notas).toBe('Gimnasio lleno');
    expect(registro.calentamiento).toEqual([false, true]);
    expect(perdidos).toEqual([]);
  });

  it('si cambia la prescripción conserva las series hechas y la nota', () => {
    const [a, ...resto] = losTres();
    const masLigero = {
      ...a,
      series: [
        { aproximacion: false, peso: 30, cantidad: 12 },
        { aproximacion: false, peso: 30, cantidad: 12 },
      ],
    };
    const { registro } = ajustarPlan(aMedias(), plan({ ejercicios: [masLigero, ...resto] }));
    expect(registro.ejercicios.a?.series.map((x) => [x.peso, x.hecha])).toEqual([
      [40, true],
      [30, false],
    ]);
    expect(registro.ejercicios.a?.nota).toBe('Agarre débil');
  });

  it('reconoce el ejercicio por nombre aunque cambie de lugar y de id', () => {
    const [a, b, c] = losTres();
    const movido = { ...a, id: 'z', bloque: 'C' };
    const { registro } = ajustarPlan(aMedias(), plan({ ejercicios: [b, c, movido] }));
    expect(registro.ejercicios.z?.series[1]?.hecha).toBe(true);
  });

  it('avisa qué anotaciones se pierden al quitar un ejercicio', () => {
    const [, b, c] = losTres();
    const { perdidos } = ajustarPlan(aMedias(), plan({ ejercicios: [b, c] }));
    expect(perdidos).toEqual(['Peso muerto rumano con mancuernas']);
  });
});
