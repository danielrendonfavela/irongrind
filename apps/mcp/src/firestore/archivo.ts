import {
  crossfitDesdeDocumento,
  documentoDeCrossfit,
  documentoDeMarca,
  documentoDeSesion,
  marcaDesdeDocumento,
  sesionDesdeDocumento,
  type ArchivoCrossfit,
  type ArchivoMarcas,
  type ArchivoSesiones,
  type ResultadoValidacion,
} from '@irongrind/core';
import type { Firestore } from 'firebase-admin/firestore';
import { logger } from 'firebase-functions';

/** Dónde y con qué forma se guarda cada tipo de sesión. */
interface Almacen<T> {
  coleccion: string;
  respaldos: string;
  /** Recibe la sesión con o sin id: el id es el del documento, no un campo. */
  aDocumento: (sesion: Omit<T, 'id'>) => object;
  desdeDocumento: (id: string, datos: unknown) => ResultadoValidacion<T>;
}

/** Lee un documento; lo que no se entiende se anota en el log y se salta. */
const lector =
  <T>({ coleccion, desdeDocumento }: Almacen<T>) =>
  (id: string, datos: unknown): T | null => {
    const resultado = desdeDocumento(id, datos);
    if (resultado.ok) return resultado.valor;
    logger.warn(`Sesión ilegible: ${coleccion}/${id}`, resultado.errores);
    return null;
  };

/**
 * Las sesiones de un usuario con el SDK de administrador. Este SDK se salta las reglas de
 * Firestore: quien lo construye ya comprobó que el usuario puede entrar.
 */
function archivoEn<T extends { id: string }>(
  db: Firestore,
  usuarioId: string,
  almacen: Almacen<T>,
) {
  const usuario = db.collection('users').doc(usuarioId);
  const sesiones = usuario.collection(almacen.coleccion);
  const respaldos = usuario.collection(almacen.respaldos);

  const leer = lector(almacen);

  return {
    async listar() {
      const { docs } = await sesiones.get();
      return docs.map((d) => leer(d.id, d.data())).filter((s) => s !== null);
    },
    async obtener(id: string) {
      const documento = await sesiones.doc(id).get();
      return documento.exists ? leer(id, documento.data()) : null;
    },
    async crear(sesion: Omit<T, 'id'>) {
      const referencia = await sesiones.add(almacen.aDocumento(sesion));
      return referencia.id;
    },
    async escribir(sesion: T) {
      await sesiones.doc(sesion.id).set(almacen.aDocumento(sesion));
    },
    async borrar(id: string) {
      await sesiones.doc(id).delete();
    },
    async respaldar(sesion: T, motivo: string) {
      const creado = new Date().toISOString();
      const documento = almacen.aDocumento(sesion);
      const referencia = await respaldos.add({ sesionId: sesion.id, motivo, creado, documento });
      return referencia.id;
    },
    async respaldos() {
      const { docs } = await respaldos.orderBy('creado', 'desc').get();
      return docs.flatMap((copia) => {
        const { sesionId, motivo, creado, documento } = copia.data();
        const sesion = leer(String(sesionId), documento);
        return sesion
          ? [{ id: copia.id, sesion, motivo: String(motivo), creado: String(creado) }]
          : [];
      });
    },
  };
}

export function crearArchivo(db: Firestore, usuarioId: string): ArchivoSesiones {
  return archivoEn(db, usuarioId, {
    coleccion: 'sesiones',
    respaldos: 'respaldos',
    aDocumento: documentoDeSesion,
    desdeDocumento: sesionDesdeDocumento,
  });
}

export function crearArchivoCrossfit(db: Firestore, usuarioId: string): ArchivoCrossfit {
  return archivoEn(db, usuarioId, {
    coleccion: 'crossfit',
    respaldos: 'respaldosCrossfit',
    aDocumento: documentoDeCrossfit,
    desdeDocumento: crossfitDesdeDocumento,
  });
}

/** Los PRs anotados a mano, en la colección que ya usa la app (ADR 0013). */
export function crearArchivoMarcas(db: Firestore, usuarioId: string): ArchivoMarcas {
  return archivoEn(db, usuarioId, {
    coleccion: 'marcas',
    respaldos: 'respaldosMarcas',
    aDocumento: documentoDeMarca,
    desdeDocumento: marcaDesdeDocumento,
  });
}
