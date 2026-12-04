import type { Autenticacion } from '@irongrind/core';
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type Auth,
} from 'firebase/auth';

export function crearAutenticacion(auth: Auth): Autenticacion {
  return {
    observar: (alCambiar) =>
      onAuthStateChanged(auth, (usuario) => {
        alCambiar(
          usuario ? { id: usuario.uid, nombre: usuario.displayName ?? usuario.email ?? '' } : null,
        );
      }),
    async entrarConGoogle() {
      await signInWithPopup(auth, new GoogleAuthProvider());
    },
    salir: () => signOut(auth),
  };
}
