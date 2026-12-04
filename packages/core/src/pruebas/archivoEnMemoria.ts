import type { ArchivoSesiones, Respaldo } from '../application/puertos';
import type { Sesion } from '../domain/sesion';

/** Archivo de sesiones para pruebas. */
export function archivoEnMemoria(iniciales: Sesion[] = []) {
  const sesiones = new Map(iniciales.map((s) => [s.id, s]));
  const copias: Respaldo[] = [];
  let siguiente = 1;
  const archivo: ArchivoSesiones = {
    listar: () => Promise.resolve([...sesiones.values()]),
    obtener: (id) => Promise.resolve(sesiones.get(id) ?? null),
    crear: (nueva) => {
      const id = `nueva-${String(siguiente++)}`;
      sesiones.set(id, { ...nueva, id });
      return Promise.resolve(id);
    },
    escribir: (sesion) => {
      sesiones.set(sesion.id, sesion);
      return Promise.resolve();
    },
    borrar: (id) => {
      sesiones.delete(id);
      return Promise.resolve();
    },
    respaldar: (sesion, motivo) => {
      const id = `respaldo-${String(copias.length + 1)}`;
      copias.push({ id, sesion, motivo, creado: '2026-12-04T00:00:00.000Z' });
      return Promise.resolve(id);
    },
    respaldos: () => Promise.resolve([...copias]),
  };
  return { archivo, sesiones, copias };
}
