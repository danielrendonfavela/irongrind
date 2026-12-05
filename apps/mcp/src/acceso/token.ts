import { decodeJwt, jwtVerify, type JWTVerifyGetKey } from 'jose';

export interface ConfiguracionToken {
  /** Dominio de AuthKit, tal como aparece en `iss`. */
  emisor: string;
  /** URL del servidor MCP: el token debe haber sido emitido para él (`aud`). */
  recurso: string;
  claves: JWTVerifyGetKey;
  /** Para el registro del servidor. Nunca recibe el token. */
  alRechazar?: (motivo: Rechazo) => void;
}

export interface Rechazo {
  motivo: string;
  /** Lo que decía el token, sin verificar: sirve para ver qué no coincidió. */
  emisor?: string | undefined;
  destinatario?: string | string[] | undefined;
}

export type VerificarToken = (token: string) => Promise<string | null>;

/**
 * Devuelve el id del usuario (el UID de Firebase, por Standalone Connect) o `null` si el token no
 * sirve: firma, emisor, destinatario o caducidad.
 */
export function crearVerificador(configuracion: ConfiguracionToken): VerificarToken {
  const { emisor, recurso, claves, alRechazar } = configuracion;
  return async (token) => {
    try {
      const { payload } = await jwtVerify(token, claves, {
        issuer: emisor,
        audience: recurso,
        requiredClaims: ['sub', 'exp'],
      });
      // WorkOS marca así los tokens de agentes que actúan sin una persona detrás.
      if (payload.sub_profile !== 'ai_agent') return payload.sub ?? null;
      alRechazar?.({ motivo: 'token de un agente sin usuario' });
    } catch (error) {
      alRechazar?.(describir(token, error));
    }
    return null;
  };
}

function describir(token: string, error: unknown): Rechazo {
  const motivo = error instanceof Error ? error.message : 'error desconocido';
  try {
    const { iss, aud } = decodeJwt(token);
    return { motivo, emisor: iss, destinatario: aud };
  } catch {
    return { motivo };
  }
}
