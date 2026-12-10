import type { Archivo, Respaldo } from '../application/puertos';
import type { Sesion } from '../domain/sesion';

/** Archivo de sesiones para pruebas. `prefijo` distingue los ids cuando hay dos archivos. */
export function archivoEnMemoria<T extends { id: string } = Sesion>(
  iniciales: T[] = [],
  prefijo = '',
) {
  const sesiones = new Map(iniciales.map((s) => [s.id, s]));
  const copias: Respaldo<T>[] = [];
  let siguiente = 1;
  const archivo: Archivo<T> = {
    listar: () => Promise.resolve([...sesiones.values()]),
    obtener: (id) => Promise.resolve(sesiones.get(id) ?? null),
    crear: (nueva) => {
      const id = `${prefijo}nueva-${String(siguiente++)}`;
      // TypeScript no deduce que volver a poner el id reconstruye un T.
      sesiones.set(id, { ...nueva, id } as unknown as T);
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
      const id = `${prefijo}respaldo-${String(copias.length + 1)}`;
      copias.push({ id, sesion, motivo, creado: '2026-12-04T00:00:00.000Z' });
      return Promise.resolve(id);
    },
    respaldos: () => Promise.resolve([...copias]),
  };
  return { archivo, sesiones, copias };
}
