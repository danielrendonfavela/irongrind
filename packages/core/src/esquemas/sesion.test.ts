import { describe, expect, it } from 'vitest';
import { plan, sesion } from '../pruebas/fabricas';
import { planSesionSchema, sesionSchema, validar } from './sesion';

describe('planSesionSchema', () => {
  it('acepta un plan bien formado', () => {
    expect(validar(planSesionSchema, plan()).ok).toBe(true);
  });

  it('acepta peso 0 para ejercicios con peso corporal', () => {
    const p = plan();
    const corporal = {
      ...p,
      ejercicios: [
        { ...p.ejercicios[0], series: [{ aproximacion: false, peso: 0, cantidad: 10 }] },
      ],
    };
    expect(validar(planSesionSchema, corporal).ok).toBe(true);
  });

  it('sin medida asume repeticiones', () => {
    const p = plan();
    const sinMedida: Record<string, unknown> = { ...p.ejercicios[0] };
    delete sinMedida.medida;
    const r = validar(planSesionSchema, { ...p, ejercicios: [sinMedida] });
    expect(r.ok && r.valor.ejercicios[0]?.medida).toBe('reps');
  });

  it('rechaza una medida desconocida', () => {
    const p = plan();
    const r = validar(planSesionSchema, {
      ...p,
      ejercicios: [{ ...p.ejercicios[0], medida: 'minutos' }],
    });
    expect(r.ok).toBe(false);
  });

  it('rechaza fechas que no son AAAA-MM-DD', () => {
    const r = validar(planSesionSchema, plan({ fecha: '3/12/2026' }));
    expect(r).toEqual({
      ok: false,
      errores: ['fecha: La fecha debe tener el formato AAAA-MM-DD'],
    });
  });

  it('rechaza ids de ejercicio repetidos', () => {
    const p = plan();
    const repetidos = { ...p, ejercicios: [p.ejercicios[0], p.ejercicios[0]] };
    const r = validar(planSesionSchema, repetidos);
    expect(r.ok).toBe(false);
    expect(!r.ok && r.errores[0]).toContain('Los id de ejercicio se repiten');
  });

  it('rechaza un ejercicio que solo tiene series de aproximación', () => {
    const p = plan();
    const soloAprox = {
      ...p,
      ejercicios: [{ ...p.ejercicios[0], series: [{ aproximacion: true, peso: 20, cantidad: 8 }] }],
    };
    const r = validar(planSesionSchema, soloAprox);
    expect(!r.ok && r.errores).toEqual([
      'ejercicios.0.series: Necesita al menos una serie efectiva',
    ]);
  });

  it('rechaza campos opcionales vacíos en vez de guardarlos', () => {
    const p = plan();
    const conVacio = { ...p, ejercicios: [{ ...p.ejercicios[0], tempo: '  ' }] };
    expect(validar(planSesionSchema, conVacio).ok).toBe(false);
  });
});

describe('sesionSchema', () => {
  it('acepta una sesión recién creada', () => {
    expect(validar(sesionSchema, sesion()).ok).toBe(true);
  });

  it('rechaza un registro al que le falta un ejercicio del plan', () => {
    const s = sesion();
    const { c: _c, ...ejercicios } = s.registro.ejercicios;
    const incompleta = { ...s, registro: { ...s.registro, ejercicios } };
    expect(validar(sesionSchema, incompleta).ok).toBe(false);
  });
});
