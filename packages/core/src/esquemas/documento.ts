import type { Sesion } from '../domain/sesion';
import { sesionSchema, validar, VERSION_ESQUEMA_SESION, type ResultadoValidacion } from './sesion';

/** Forma de una sesión guardada. El id es el del documento, no un campo. */
export interface DocumentoSesion extends Omit<Sesion, 'id'> {
  schemaVersion: number;
}

export function documentoDeSesion({ plan, registro }: Omit<Sesion, 'id'>): DocumentoSesion {
  return { schemaVersion: VERSION_ESQUEMA_SESION, plan, registro };
}

/**
 * Valida lo leído de la base. Una versión desconocida no se interpreta a ciegas.
 * v1 → v2 solo agregó campos opcionales (las pausas): un documento v1 se lee tal cual, sin pausas,
 * y queda en v2 la siguiente vez que se guarda.
 */
export function sesionDesdeDocumento(id: string, datos: unknown): ResultadoValidacion<Sesion> {
  const version = (datos as { schemaVersion?: unknown } | null | undefined)?.schemaVersion;
  if (version !== 1 && version !== VERSION_ESQUEMA_SESION) {
    return { ok: false, errores: [`schemaVersion: versión no soportada (${String(version)})`] };
  }
  return validar(sesionSchema, { ...(datos as object), id });
}
