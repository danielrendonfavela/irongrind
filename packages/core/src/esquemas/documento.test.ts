import { describe, expect, it } from 'vitest';
import { sesion } from '../pruebas/fabricas';
import { documentoDeSesion, sesionDesdeDocumento } from './documento';

describe('documento de sesión', () => {
  it('guardar y leer devuelve la misma sesión', () => {
    const original = sesion('abc');
    const documento = documentoDeSesion(original);
    expect(documento).not.toHaveProperty('id');
    expect(sesionDesdeDocumento('abc', documento)).toEqual({ ok: true, valor: original });
  });

  it('lee un documento v1, que no tiene pausas, igual que antes', () => {
    const original = sesion('abc');
    const v1 = { ...documentoDeSesion(original), schemaVersion: 1 };
    expect(sesionDesdeDocumento('abc', v1)).toEqual({ ok: true, valor: original });
  });

  it('conserva el tiempo en pausa al guardar y leer', () => {
    const original = sesion('abc');
    const pausada = {
      ...original,
      registro: { ...original.registro, pausadoSeg: 90, pausadoDesde: '2026-12-04T01:30:00.000Z' },
    };
    expect(sesionDesdeDocumento('abc', documentoDeSesion(pausada))).toEqual({
      ok: true,
      valor: pausada,
    });
  });

  it('no interpreta una versión que no conoce', () => {
    const futuro = { ...documentoDeSesion(sesion()), schemaVersion: 99 };
    expect(sesionDesdeDocumento('x', futuro)).toEqual({
      ok: false,
      errores: ['schemaVersion: versión no soportada (99)'],
    });
  });

  it('rechaza un documento incompleto', () => {
    expect(sesionDesdeDocumento('x', { schemaVersion: 1 }).ok).toBe(false);
  });
});
