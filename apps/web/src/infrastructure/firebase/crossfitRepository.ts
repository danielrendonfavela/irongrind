import {
  crossfitDesdeDocumento,
  documentoDeCrossfit,
  type CrossfitGuardados,
  type CrossfitRepository,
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

function leer(documentos: QueryDocumentSnapshot[]): CrossfitGuardados {
  const guardados: CrossfitGuardados = { workouts: [], ilegibles: [] };
  for (const documento of documentos) {
    const resultado = crossfitDesdeDocumento(documento.id, documento.data());
    if (resultado.ok) guardados.workouts.push(resultado.valor);
    else guardados.ilegibles.push(documento.id);
  }
  return guardados;
}

export function crearCrossfitRepository(db: Firestore, usuarioId: string): CrossfitRepository {
  const workouts = collection(db, 'users', usuarioId, 'crossfit');
  return {
    crear(workout) {
      const referencia = doc(workouts);
      return { id: referencia.id, confirmada: setDoc(referencia, documentoDeCrossfit(workout)) };
    },
    guardar: (workout) => setDoc(doc(workouts, workout.id), documentoDeCrossfit(workout)),
    observar(alCambiar, alFallar) {
      return onSnapshot(
        workouts,
        (consulta) => {
          alCambiar(leer(consulta.docs));
        },
        alFallar,
      );
    },
    borrar: (id) => deleteDoc(doc(workouts, id)),
  };
}
