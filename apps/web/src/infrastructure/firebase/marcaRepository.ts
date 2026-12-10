import {
  documentoDeMarca,
  marcaDesdeDocumento,
  type MarcaRepository,
  type MarcasGuardadas,
} from '@irongrind/core';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  setDoc,
  type Firestore,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';

function leer(documentos: QueryDocumentSnapshot[]): MarcasGuardadas {
  const guardadas: MarcasGuardadas = { marcas: [], ilegibles: [] };
  for (const documento of documentos) {
    const resultado = marcaDesdeDocumento(documento.id, documento.data());
    if (resultado.ok) guardadas.marcas.push(resultado.valor);
    else guardadas.ilegibles.push(documento.id);
  }
  return guardadas;
}

export function crearMarcaRepository(db: Firestore, usuarioId: string): MarcaRepository {
  const marcas = collection(db, 'users', usuarioId, 'marcas');
  return {
    observar(alCambiar, alFallar) {
      return onSnapshot(
        marcas,
        (consulta) => {
          alCambiar(leer(consulta.docs));
        },
        alFallar,
      );
    },
    crear: (marca) => setDoc(doc(marcas), documentoDeMarca(marca)),
    borrar: (id) => deleteDoc(doc(marcas, id)),
  };
}
