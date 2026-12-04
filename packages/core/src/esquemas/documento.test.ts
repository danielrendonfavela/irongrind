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
