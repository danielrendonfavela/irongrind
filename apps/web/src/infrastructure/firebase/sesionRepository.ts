import {
  documentoDeSesion,
  sesionDesdeDocumento,
  type Sesion,
  type SesionesGuardadas,
  type SesionRepository,
} from '@irongrind/core';
import {
  collection,
  doc,
  onSnapshot,
  setDoc,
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
    crear(sesion) {
      const referencia = doc(sesiones);
      return { id: referencia.id, confirmada: setDoc(referencia, documentoDeSesion(sesion)) };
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
