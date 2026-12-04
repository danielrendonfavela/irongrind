import type { RegistroSesion, Sesion } from '../domain/sesion';

export interface SesionesGuardadas {
  sesiones: Sesion[];
  /** Documentos que no se pudieron leer. Se informan en vez de esconder el resto. */
  ilegibles: string[];
}

/**
 * Sesiones de un usuario. Las escrituras se aplican de inmediato en el dispositivo; la promesa
 * se resuelve cuando el servidor las confirma, así que sin conexión queda pendiente.
 */
export interface SesionRepository {
  /** Guarda una sesión nueva y devuelve el id que se le asignó. */
  crear(sesion: Omit<Sesion, 'id'>): Promise<string>;
  guardarRegistro(id: string, registro: RegistroSesion): Promise<void>;
  /** Entrega las sesiones ahora y en cada cambio. Devuelve la función para dejar de observar. */
  observar(
    alCambiar: (guardadas: SesionesGuardadas) => void,
    alFallar: (error: Error) => void,
  ): () => void;
}

export interface Usuario {
  id: string;
  nombre: string;
}

export interface Autenticacion {
  /** `null` mientras nadie haya entrado. Devuelve la función para dejar de observar. */
  observar(alCambiar: (usuario: Usuario | null) => void): () => void;
  entrarConGoogle(): Promise<void>;
  salir(): Promise<void>;
}
