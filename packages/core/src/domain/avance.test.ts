import { describe, expect, it } from 'vitest';
import { sesion } from '../pruebas/fabricas';
import { avanceEjercicio, ejercicioActual } from './avance';
import {
  alternarOmitido,
  alternarSerieHecha,
  empezar,
  obtenerRegistroEjercicio,
  terminar,
} from './registro';
import type { RegistroSesion, Sesion } from './sesion';

const AHORA = new Date('2026-12-04T01:30:00.000Z');

const con = (cambio: (r: RegistroSesion) => RegistroSesion, s = sesion()): Sesion => ({
  ...s,
  registro: cambio(s.registro),
});
const marcar = (id: string, indice: number) => (r: RegistroSesion) =>
  alternarSerieHecha(r, id, indice, AHORA);
const empezada = () => con((r) => empezar(r, AHORA));

describe('avanceEjercicio', () => {
  it('no cuenta las series de aproximación', () => {
    const s = con(marcar('a', 0));
    expect(avanceEjercicio(obtenerRegistroEjercicio(s.registro, 'a'))).toEqual({
      hechas: 0,
      totales: 2,
      completo: false,
    });
  });

  it('está completo con todas las efectivas hechas', () => {
    const s = con(marcar('a', 2), con(marcar('a', 1)));
    expect(avanceEjercicio(obtenerRegistroEjercicio(s.registro, 'a')).completo).toBe(true);
  });
});

describe('ejercicioActual', () => {
  it('no hay ninguno antes de empezar ni después de terminar', () => {
    expect(ejercicioActual(sesion(), null)).toBeNull();
    const terminada = con((r) => terminar(r, AHORA), empezada());
    expect(ejercicioActual(terminada, 'a')).toBeNull();
  });

  it('es el que se abrió, aunque se haya saltado el orden', () => {
    expect(ejercicioActual(empezada(), 'c')).toBe('c');
  });

  it('pasa al primero que falte cuando el abierto se completa u omite', () => {
    const omitido = con((r) => alternarOmitido(r, 'b'), empezada());
    expect(ejercicioActual(omitido, 'b')).toBe('a');
    const completo = con(marcar('a', 2), con(marcar('a', 1), empezada()));
    expect(ejercicioActual(completo, 'a')).toBe('b');
  });
});
