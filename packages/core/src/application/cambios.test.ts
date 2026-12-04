import { describe, expect, it } from 'vitest';
import {
  alternarOmitido,
  alternarSerieHecha,
  anotarEjercicio,
  editarSerie,
} from '../domain/registro';
import type { RegistroSesion } from '../domain/sesion';
import { archivoEnMemoria } from '../pruebas/archivoEnMemoria';
import { plan, sesion } from '../pruebas/fabricas';
import {
  borrarSesion,
  corregirRegistro,
  crearRutina,
  editarRutina,
  restaurarRespaldo,
} from './cambios';

const empezada = () => {
  const s = sesion('hecha');
  const registro = alternarSerieHecha(s.registro, 'a', 1, new Date('2026-12-04T01:00:00Z'));
  return { ...s, registro };
};

describe('crearRutina', () => {
  it('guarda un plan válido con el registro en blanco', async () => {
    const { archivo, sesiones } = archivoEnMemoria();
    expect(await crearRutina(archivo, plan())).toEqual({ ok: true, valor: { id: 'nueva-1' } });
    expect(sesiones.get('nueva-1')?.registro.inicio).toBeUndefined();
  });

  it('con un plan inválido no guarda nada y explica qué corregir', async () => {
    const { archivo, sesiones } = archivoEnMemoria();
    const r = await crearRutina(archivo, { ...plan(), ejercicios: [] });
    expect(!r.ok && r.errores[0]).toMatch(/^ejercicios:/);
    expect(sesiones.size).toBe(0);
  });
});

describe('editarRutina', () => {
  it('reemplaza el plan de una sesión sin empezar y respalda la anterior', async () => {
    const { archivo, sesiones, copias } = archivoEnMemoria([sesion('s1')]);
    const r = await editarRutina(archivo, 's1', plan({ titulo: 'Otro día' }));
    expect(r.ok).toBe(true);
    expect(sesiones.get('s1')?.plan.titulo).toBe('Otro día');
    expect(copias[0]?.sesion.plan.titulo).toBe('Bisagra, jalón vertical y prensa');
  });

  it.each([
    ['una nota', (r: RegistroSesion) => anotarEjercicio(r, 'a', 'Hombro raro')],
    ['un peso cambiado', (r: RegistroSesion) => editarSerie(r, 'a', 1, { peso: 55, unidad: 'lb' })],
    ['un ejercicio omitido', (r: RegistroSesion) => alternarOmitido(r, 'b')],
  ])('no pisa %s aunque la sesión siga sin empezar', async (_caso, anotar) => {
    const s = sesion('s1');
    const { archivo, copias } = archivoEnMemoria([{ ...s, registro: anotar(s.registro) }]);
    expect((await editarRutina(archivo, 's1', plan({ titulo: 'Otro' }))).ok).toBe(false);
    expect(copias).toHaveLength(0);
  });

  it('reconoce un registro en blanco aunque la base cambie el orden de sus claves', async () => {
    const s = sesion('s1');
    const revuelto = Object.fromEntries(Object.entries(s.registro).reverse()) as RegistroSesion;
    const { archivo } = archivoEnMemoria([{ ...s, registro: revuelto }]);
    expect((await editarRutina(archivo, 's1', plan())).ok).toBe(true);
  });

  it('no toca una sesión que ya se empezó', async () => {
    const original = empezada();
    const { archivo, sesiones, copias } = archivoEnMemoria([original]);
    const r = await editarRutina(archivo, 'hecha', plan({ titulo: 'Otro día' }));
    expect(r.ok).toBe(false);
    expect(sesiones.get('hecha')).toEqual(original);
    expect(copias).toHaveLength(0);
  });
});

describe('corregirRegistro y borrarSesion', () => {
  it('corregir respalda lo que había antes', async () => {
    const original = empezada();
    const { archivo, sesiones, copias } = archivoEnMemoria([original]);
    await corregirRegistro(archivo, 'hecha', { ...original.registro, notas: 'Corregida' });
    expect(sesiones.get('hecha')?.registro.notas).toBe('Corregida');
    expect(copias[0]?.sesion.registro.notas).toBe('');
  });

  it('un registro que no corresponde al plan no se guarda', async () => {
    const { archivo, copias } = archivoEnMemoria([sesion('s1')]);
    const r = await corregirRegistro(archivo, 's1', { ...sesion().registro, ejercicios: {} });
    expect(r.ok).toBe(false);
    expect(copias).toHaveLength(0);
  });

  it('una sesión borrada se puede restaurar tal como estaba', async () => {
    const original = empezada();
    const { archivo, sesiones, copias } = archivoEnMemoria([original]);
    await borrarSesion(archivo, 'hecha');
    expect(sesiones.has('hecha')).toBe(false);
    await restaurarRespaldo(archivo, copias[0]?.id ?? '');
    expect(sesiones.get('hecha')).toEqual(original);
  });

  it('avisa si la sesión o el respaldo no existen', async () => {
    const { archivo } = archivoEnMemoria();
    expect((await borrarSesion(archivo, 'x')).ok).toBe(false);
    expect((await restaurarRespaldo(archivo, 'x')).ok).toBe(false);
  });
});
