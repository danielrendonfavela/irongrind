import type { Auth } from 'firebase-admin/auth';
import type { DependenciasAcceso } from './completar';

export function crearVerificadorFirebase(
  auth: Pick<Auth, 'verifyIdToken'>,
): DependenciasAcceso['verificarFirebase'] {
  return async (idToken) => {
    try {
      // `true` rechaza también sesiones revocadas y cuentas deshabilitadas.
      const { uid, email, email_verified: verificado } = await auth.verifyIdToken(idToken, true);
      return email && verificado ? { uid, correo: email } : null;
    } catch {
      // Caducado, revocado o inventado: para quien llama es lo mismo, hay que volver a entrar.
      return null;
    }
  };
}
