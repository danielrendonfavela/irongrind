import { describe, expect, it } from 'vitest';
import type { SesionCrossfit } from '../domain/crossfit';
import type { MarcaAMano } from '../domain/records';
import { archivoEnMemoria } from '../pruebas/archivoEnMemoria';
import { bloqueCrossfit, crossfit } from '../pruebas/fabricas';
import { anotarMarca, corregirMarca, listarRecords, verRecord } from './marcas';

const deadlift = {
  nombre: 'deadlifts',
  fecha: '2026-12-10',
  peso: 140,
  unidad: 'kg',
  reps: 1,
} as const;

function fuentes(marcas: MarcaAMano[] = [], workouts: SesionCrossfit[] = []) {
  const deMarcas = archivoEnMemoria(marcas, 'pr-');
  return {
    deMarcas,
    fuentes: {
      sesiones: archivoEnMemoria().archivo,
      crossfit: archivoEnMemoria(workouts, 'cf-').archivo,
      marcas: deMarcas.archivo,
    },
  };
}

describe('PRs anotados a mano', () => {
  it('se guardan con el nombre del catálogo, como en la app', async () => {
    const { deMarcas } = fuentes();
    const r = await anotarMarca(deMarcas.archivo, deadlift);
    expect(r).toEqual({ ok: true, valor: { id: 'pr-nueva-1' } });
    expect(deMarcas.sesiones.get('pr-nueva-1')?.nombre).toBe('Deadlift');
  });

  it('con más de 10 reps no son un PR', async () => {
    const { deMarcas } = fuentes();
    const r = await anotarMarca(deMarcas.archivo, { ...deadlift, reps: 12 });
    expect(r.ok).toBe(false);
    expect(deMarcas.sesiones.size).toBe(0);
  });

  it('corregir deja un respaldo con lo que había', async () => {
    const original: MarcaAMano = { ...deadlift, id: 'm1', nombre: 'Deadlift' };
    const { deMarcas } = fuentes([original]);
    await corregirMarca(deMarcas.archivo, 'm1', { ...deadlift, peso: 145 });
    expect(deMarcas.sesiones.get('m1')?.peso).toBe(145);
    expect(deMarcas.copias).toMatchObject([
      { sesion: original, motivo: 'antes de corregir el PR' },
    ]);
  });

  it('solo se corrigen los que se anotaron a mano', async () => {
    const { deMarcas } = fuentes();
    const r = await corregirMarca(deMarcas.archivo, 'de-una-sesion', deadlift);
    expect(r.ok).toBe(false);
    expect(deMarcas.sesiones.size).toBe(0);
  });
});

describe('récords para la IA', () => {
  const anotada: MarcaAMano = { ...deadlift, id: 'm1', nombre: 'Deadlift' };

  it('dan el máximo en libras y la marca a mano con su unidad', async () => {
    const { lifts } = await listarRecords(fuentes([anotada]).fuentes);
    expect(lifts).toEqual([
      {
        nombre: 'Deadlift',
        porMano: false,
        maximoLb: {
          valor: 308.6,
          probado: true,
          marca: { fecha: '2026-12-10', peso: 308.6, reps: 1, aMano: 'm1' },
        },
        anotadasAMano: [anotada],
      },
    ]);
  });

  it('dan la mejor vez de cada WOD y en qué sesión quedó', async () => {
    const vez = (id: string, fecha: string, tiempoSeg: number) =>
      crossfit(id, { fecha, bloques: [bloqueCrossfit({ resultado: { tiempoSeg } })] });
    const { wods } = await listarRecords(
      fuentes([], [vez('a', '2026-12-01', 300), vez('b', '2026-12-08', 280)]).fuentes,
    );
    expect(wods).toMatchObject([
      { ejercicios: ['Burpee'], veces: 2, mejor: { sesionId: 'b', resultado: { tiempoSeg: 280 } } },
    ]);
  });

  it('encuentran un levantamiento aunque lo escriban distinto', async () => {
    const lift = await verRecord(fuentes([anotada]).fuentes, 'DEADLIFTS');
    expect(lift?.progresoLb).toHaveLength(1);
    expect(await verRecord(fuentes([anotada]).fuentes, 'Snatch')).toBeNull();
  });
});
