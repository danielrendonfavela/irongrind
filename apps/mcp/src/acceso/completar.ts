interface Identidad {
  uid: string;
  correo: string;
}

export interface DependenciasAcceso {
  /** `null` si el token de Firebase no es válido o el correo no está verificado. */
  verificarFirebase: (idToken: string) => Promise<Identidad | null>;
  permitido: (uid: string) => Promise<boolean>;
  claveWorkos: () => string;
  pedir: typeof fetch;
}

const COMPLETAR = 'https://api.workos.com/authkit/oauth2/complete';

/**
 * Último paso de Standalone Connect: el usuario ya entró con su cuenta de la app y aquí se le
 * confirma a WorkOS quién es. La identidad sale solo del token verificado, nunca del navegador.
 */
export async function completarAcceso(
  peticion: { idToken: string; externalAuthId: string },
  deps: DependenciasAcceso,
): Promise<{ estado: number; cuerpo: Record<string, string> }> {
  const identidad = await deps.verificarFirebase(peticion.idToken);
  if (!identidad) return { estado: 401, cuerpo: { error: 'Vuelve a entrar a tu cuenta.' } };
  if (!(await deps.permitido(identidad.uid))) {
    return { estado: 403, cuerpo: { error: 'Esta cuenta no tiene acceso.' } };
  }
  const respuesta = await deps.pedir(COMPLETAR, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${deps.claveWorkos()}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      external_auth_id: peticion.externalAuthId,
      user: { id: identidad.uid, email: identidad.correo },
    }),
  });
  const datos = (await respuesta.json().catch(() => ({}))) as { redirect_uri?: unknown };
  if (!respuesta.ok || typeof datos.redirect_uri !== 'string') {
    return {
      estado: 502,
      cuerpo: { error: 'No se pudo completar. Vuelve a conectar desde tu IA.' },
    };
  }
  return { estado: 200, cuerpo: { redirectUri: datos.redirect_uri } };
}
