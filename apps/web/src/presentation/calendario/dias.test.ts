import { crearRegistro, type Sesion } from '@irongrind/core';
import { crossfitDePrueba, planDePrueba } from '@irongrind/core/pruebas';
import { describe, expect, it } from 'vitest';
import { agruparPorDia, DIA_LIBRE, estadoDelDia } from './dias';

const plan = planDePrueba({ fecha: '2026-12-09' });
const pendiente: Sesion = { id: 'g', plan, registro: crearRegistro(plan) };
const wod = crossfitDePrueba('c', { fecha: '2026-12-09' });

describe('un día del calendario', () => {
  it('junta el gym y el CrossFit de la misma fecha', () => {
    expect(agruparPorDia([pendiente], [wod]).get('2026-12-09')).toEqual({
      gym: [pendiente],
      crossfit: [wod],
    });
  });

  it('con solo CrossFit está hecho', () => {
    expect(estadoDelDia({ ...DIA_LIBRE, crossfit: [wod] })).toBe('hecho');
  });

  it('sigue pendiente si falta la rutina de gym, aunque haya CrossFit', () => {
    expect(estadoDelDia({ gym: [pendiente], crossfit: [wod] })).toBe('pendiente');
  });
});
