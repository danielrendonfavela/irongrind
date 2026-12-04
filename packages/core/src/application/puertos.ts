import type { Sesion } from '../domain/sesion';

/** Persistencia de sesiones. La implementa la infraestructura (Firestore, o memoria en pruebas). */
export interface SesionRepository {
  /** Guarda una sesión nueva y devuelve el id que se le asignó. */
  crear(sesion: Omit<Sesion, 'id'>): Promise<string>;
}
