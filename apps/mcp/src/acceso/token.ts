import { jwtVerify, type JWTVerifyGetKey } from 'jose';

export interface ConfiguracionToken {
  /** Dominio de AuthKit, tal como aparece en `iss`. */
  emisor: string;
  /** URL del servidor MCP: el token debe haber sido emitido para él (`aud`). */
  recurso: string;
  claves: JWTVerifyGetKey;
}

export type VerificarToken = (token: string) => Promise<string | null>;

/**
 * Devuelve el id del usuario (el UID de Firebase, por Standalone Connect) o `null` si el token no
 * sirve: firma, emisor, destinatario o caducidad.
 */
export function crearVerificador({ emisor, recurso, claves }: ConfiguracionToken): VerificarToken {
  return async (token) => {
    try {
      const { payload } = await jwtVerify(token, claves, {
        issuer: emisor,
        audience: recurso,
        requiredClaims: ['sub', 'exp'],
      });
      // WorkOS marca así los tokens de agentes que actúan sin una persona detrás.
      return payload.sub_profile === 'ai_agent' ? null : (payload.sub ?? null);
    } catch {
      return null;
    }
  };
}
