import {
  documentoDeSesion,
  sesionDesdeDocumento,
  type Sesion,
  type SesionesGuardadas,
  type SesionRepository,
} from '@irongrind/core';
import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  updateDoc,
  type Firestore,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';

function leer(documentos: QueryDocumentSnapshot[]): SesionesGuardadas {
  const sesiones: Sesion[] = [];
  const ilegibles: string[] = [];
  for (const documento of documentos) {
    const resultado = sesionDesdeDocumento(documento.id, documento.data());
    if (resultado.ok) sesiones.push(resultado.valor);
    else ilegibles.push(documento.id);
  }
  return { sesiones, ilegibles };
}

export function crearSesionRepository(db: Firestore, usuarioId: string): SesionRepository {
  const sesiones = collection(db, 'users', usuarioId, 'sesiones');
  return {
    async crear(sesion) {
      const referencia = await addDoc(sesiones, documentoDeSesion(sesion));
      return referencia.id;
    },
    guardarRegistro: (id, registro) => updateDoc(doc(sesiones, id), { registro }),
    observar(alCambiar, alFallar) {
      return onSnapshot(
        sesiones,
        (consulta) => {
          alCambiar(leer(consulta.docs));
        },
        alFallar,
      );
    },
  };
}
