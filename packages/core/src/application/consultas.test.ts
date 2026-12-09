import { describe, expect, it } from 'vitest';
import { pausar, reanudar } from '../domain/pausa';
import { alternarSerieHecha, anotarEjercicio, empezar, terminar } from '../domain/registro';
import { archivoEnMemoria } from '../pruebas/archivoEnMemoria';
import { sesion } from '../pruebas/fabricas';
import { historialEjercicio, resumirSesiones } from './consultas';

const hecha = (id: string, fecha: string) => {
  const s = sesion(id, { fecha });
  let registro = alternarSerieHecha(s.registro, 'a', 1, new Date('2026-12-04T01:00:00Z'));
  registro = anotarEjercicio(registro, 'a', 'Agarre débil');
  return { ...s, registro };
};

describe('consultas del asistente', () => {
  it('resume las sesiones de la más reciente a la más antigua', async () => {
    const { archivo } = archivoEnMemoria([hecha('vieja', '2026-11-22'), sesion('nueva')]);
    const resumen = await resumirSesiones(archivo);
    expect(resumen.map((r) => [r.id, r.estado, r.seriesHechas])).toEqual([
      ['nueva', 'planeada', 0],
      ['vieja', 'en_curso', 1],
    ]);
  });

  it('la duración de una sesión terminada no cuenta sus pausas', async () => {
    const a = (hora: string) => new Date(`2026-12-04T${hora}:00.000Z`);
    const s = sesion('con-pausa', { fecha: '2026-12-04' });
    let registro = empezar(s.registro, a('10:00'));
    registro = reanudar(pausar(registro, a('10:10')), a('10:25'));
    const terminada = { ...s, registro: terminar(registro, a('10:45')) };
    const { archivo } = archivoEnMemoria([terminada, sesion('abierta')]);
    const resumen = await resumirSesiones(archivo);
    expect(resumen.map((r) => [r.id, r.duracionMin])).toEqual([
      ['con-pausa', 30],
      ['abierta', null],
    ]);
  });

  it('el historial de un ejercicio trae solo lo hecho, con su nota', async () => {
    const { archivo } = archivoEnMemoria([hecha('vieja', '2026-11-22'), sesion('nueva')]);
    const veces = await historialEjercicio(archivo, 'peso muerto RUMANO con mancuernas');
    expect(veces).toHaveLength(1);
    expect(veces[0]).toMatchObject({ sesionId: 'vieja', nota: 'Agarre débil' });
    expect(veces[0]?.series).toEqual([{ peso: 40, unidad: 'lb', cantidad: 10, rir: null }]);
  });
});
