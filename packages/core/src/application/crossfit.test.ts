import { describe, expect, it } from 'vitest';
import type { SesionCrossfit } from '../domain/crossfit';
import { archivoEnMemoria } from '../pruebas/archivoEnMemoria';
import { crossfit } from '../pruebas/fabricas';
import { borrarSesion, restaurarRespaldo } from './cambios';
import { corregirCrossfit, crearCrossfit, listarCrossfit, verCrossfit } from './crossfit';

const workout = {
  fecha: '2026-12-09',
  bloques: [{ formato: 'amrap', duracionSeg: 600, ejercicios: [{ nombre: 'burpees' }] }],
};

const vacio = () => archivoEnMemoria<SesionCrossfit>();

describe('registrar CrossFit', () => {
  it('guarda el workout con los nombres del catálogo', async () => {
    const { archivo, sesiones } = vacio();
    await crearCrossfit(archivo, workout);
    expect(sesiones.get('nueva-1')?.bloques[0]?.ejercicios[0]?.nombre).toBe('Burpee');
  });

  it('avisa que ya se había hecho', async () => {
    const { archivo } = vacio();
    await crearCrossfit(archivo, { ...workout, fecha: '2026-11-01', nombre: 'Prueba' });
    const r = await crearCrossfit(archivo, workout);
    expect(r.ok && r.valor.otrasVeces).toMatchObject([{ fecha: '2026-11-01', nombre: 'Prueba' }]);
  });

  it('no guarda nada si los datos no son válidos', async () => {
    const { archivo, sesiones } = vacio();
    const r = await crearCrossfit(archivo, { ...workout, bloques: [] });
    expect(r.ok).toBe(false);
    expect(sesiones.size).toBe(0);
  });

  it('corregir pone el nombre y deja respaldo de lo anterior', async () => {
    const { archivo, sesiones, copias } = vacio();
    await crearCrossfit(archivo, workout);
    await corregirCrossfit(archivo, 'nueva-1', { ...workout, nombre: 'Burpees del jueves' });
    expect(sesiones.get('nueva-1')?.nombre).toBe('Burpees del jueves');
    expect(copias[0]?.sesion.nombre).toBeUndefined();
  });

  it('no corrige un workout que no existe', async () => {
    expect((await corregirCrossfit(vacio().archivo, 'otro', workout)).ok).toBe(false);
  });

  it('un workout borrado se puede restaurar', async () => {
    const { archivo, sesiones } = vacio();
    await crearCrossfit(archivo, workout);
    await borrarSesion(archivo, 'nueva-1');
    expect(sesiones.size).toBe(0);
    await restaurarRespaldo(archivo, 'respaldo-1');
    expect(sesiones.has('nueva-1')).toBe(true);
  });

  it('lista del más reciente al más antiguo y al ver uno trae sus otras veces', async () => {
    const { archivo } = archivoEnMemoria([
      crossfit('vieja', { fecha: '2026-10-01' }),
      crossfit('nueva', { fecha: '2026-12-01' }),
    ]);
    expect((await listarCrossfit(archivo)).map((s) => s.id)).toEqual(['nueva', 'vieja']);
    expect((await verCrossfit(archivo, 'nueva'))?.otrasVeces).toMatchObject([
      { sesionId: 'vieja' },
    ]);
  });
});
