import type { ConexionAsistente } from '@irongrind/core';
import type { Auth } from 'firebase/auth';

/** Habla con el servidor MCP, que vive en el mismo dominio que la app. */
export function crearConexionAsistente(auth: Auth): ConexionAsistente {
  return {
    // El servidor espera esta dirección exacta, aunque la app se haya abierto desde .web.app.
    direccion: `https://${String(auth.app.options.authDomain)}/mcp`,
    async completar(solicitud) {
      const idToken = await auth.currentUser?.getIdToken();
      const respuesta = await fetch('/oauth/completar', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ idToken, externalAuthId: solicitud }),
      });
      const datos = (await respuesta.json().catch(() => ({}))) as {
        redirectUri?: string;
        error?: string;
      };
      if (!respuesta.ok || !datos.redirectUri?.startsWith('https://')) {
        throw new Error(datos.error ?? 'No se pudo conectar. Vuelve a intentarlo desde tu IA.');
      }
      return datos.redirectUri;
    },
  };
}
