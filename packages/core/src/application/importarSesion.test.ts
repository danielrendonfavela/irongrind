import { describe, expect, it } from 'vitest';
import type { Sesion } from '../domain/sesion';
import { plan } from '../pruebas/fabricas';
import { importarSesion } from './importarSesion';
import type { SesionRepository } from './puertos';

function repositorioEnMemoria() {
  const guardadas: Omit<Sesion, 'id'>[] = [];
  const repositorio: Pick<SesionRepository, 'crear'> = {
    crear: (sesion) => {
      guardadas.push(sesion);
      return { id: `id-${String(guardadas.length)}`, confirmada: Promise.resolve() };
    },
  };
  return { repositorio, guardadas };
}

describe('importarSesion', () => {
  it('guarda un plan válido con el registro en blanco', async () => {
    const { repositorio, guardadas } = repositorioEnMemoria();
    const resultado = await importarSesion(plan(), repositorio);
    expect(resultado).toEqual({ ok: true, id: 'id-1' });
    expect(guardadas[0]?.registro.inicio).toBeUndefined();
    expect(guardadas[0]?.registro.ejercicios.a?.series).toHaveLength(3);
  });

  it('con un plan inválido no guarda nada y explica qué corregir', async () => {
    const { repositorio, guardadas } = repositorioEnMemoria();
    const resultado = await importarSesion({ ...plan(), ejercicios: [] }, repositorio);
    expect(resultado.ok).toBe(false);
    expect(!resultado.ok && resultado.errores[0]).toMatch(/^ejercicios:/);
    expect(guardadas).toHaveLength(0);
  });
});
