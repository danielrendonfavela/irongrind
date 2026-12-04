import {
  documentoDeSesion,
  sesionDesdeDocumento,
  type ArchivoSesiones,
  type Respaldo,
  type Sesion,
} from '@irongrind/core';
import type { Firestore } from 'firebase-admin/firestore';
import { logger } from 'firebase-functions';

function leer(id: string, datos: unknown): Sesion | null {
  const resultado = sesionDesdeDocumento(id, datos);
  if (resultado.ok) return resultado.valor;
  logger.warn(`Sesión ilegible: ${id}`, resultado.errores);
  return null;
}

/**
 * Las sesiones de un usuario con el SDK de administrador. Este SDK se salta las reglas de
 * Firestore: quien lo construye ya comprobó que el usuario puede entrar.
 */
export function crearArchivo(db: Firestore, usuarioId: string): ArchivoSesiones {
  const usuario = db.collection('users').doc(usuarioId);
  const sesiones = usuario.collection('sesiones');
  const respaldos = usuario.collection('respaldos');
  return {
    async listar() {
      const { docs } = await sesiones.get();
      return docs.map((d) => leer(d.id, d.data())).filter((s) => s !== null);
    },
    async obtener(id) {
      const documento = await sesiones.doc(id).get();
      return documento.exists ? leer(id, documento.data()) : null;
    },
    async crear(sesion) {
      const referencia = await sesiones.add(documentoDeSesion(sesion));
      return referencia.id;
    },
    async escribir(sesion) {
      await sesiones.doc(sesion.id).set(documentoDeSesion(sesion));
    },
    async borrar(id) {
      await sesiones.doc(id).delete();
    },
    async respaldar(sesion, motivo) {
      const creado = new Date().toISOString();
      const documento = documentoDeSesion(sesion);
      const referencia = await respaldos.add({ sesionId: sesion.id, motivo, creado, documento });
      return referencia.id;
    },
    async respaldos() {
      const { docs } = await respaldos.orderBy('creado', 'desc').get();
      return docs.map(aRespaldo).filter((r) => r !== null);
    },
  };
}

function aRespaldo(copia: { id: string; data: () => Record<string, unknown> }): Respaldo | null {
  const { sesionId, motivo, creado, documento } = copia.data();
  const sesion = leer(String(sesionId), documento);
  return sesion && { id: copia.id, sesion, motivo: String(motivo), creado: String(creado) };
}
