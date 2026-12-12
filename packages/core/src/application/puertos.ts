import type { SesionCrossfit } from '../domain/crossfit';
import type { MarcaAMano } from '../domain/records';
import type { RegistroSesion, Sesion } from '../domain/sesion';

export interface SesionesGuardadas {
  sesiones: Sesion[];
  /** Documentos que no se pudieron leer. Se informan en vez de esconder el resto. */
  ilegibles: string[];
}

export interface SesionCreada {
  /** Disponible de inmediato, también sin conexión. */
  id: string;
  /** Se resuelve cuando el servidor confirma. */
  confirmada: Promise<void>;
}

/**
 * Sesiones de un usuario. Las escrituras se aplican de inmediato en el dispositivo; la promesa
 * se resuelve cuando el servidor las confirma, así que sin conexión queda pendiente.
 */
export interface SesionRepository {
  /** Guarda una sesión nueva. */
  crear(sesion: Omit<Sesion, 'id'>): SesionCreada;
  guardarRegistro(id: string, registro: RegistroSesion): Promise<void>;
  /** Entrega las sesiones ahora y en cada cambio. Devuelve la función para dejar de observar. */
  observar(
    alCambiar: (guardadas: SesionesGuardadas) => void,
    alFallar: (error: Error) => void,
  ): () => void;
}

export interface CrossfitGuardados {
  workouts: SesionCrossfit[];
  /** Documentos que no se pudieron leer. */
  ilegibles: string[];
}

/** Workouts de CrossFit de un usuario, como los ve la app. */
export interface CrossfitRepository {
  /** Guarda uno nuevo. */
  crear(workout: Omit<SesionCrossfit, 'id'>): SesionCreada;
  /** Reemplaza uno ya guardado. */
  guardar(workout: SesionCrossfit): Promise<void>;
  observar(
    alCambiar: (guardados: CrossfitGuardados) => void,
    alFallar: (error: Error) => void,
  ): () => void;
  /** Igual que en el gym: se aplica de inmediato y se confirma cuando hay conexión. */
  borrar(id: string): Promise<void>;
}

export interface MarcasGuardadas {
  marcas: MarcaAMano[];
  /** Documentos que no se pudieron leer. */
  ilegibles: string[];
}

/** Los PRs que el usuario anotó a mano. */
export interface MarcaRepository {
  observar(
    alCambiar: (guardadas: MarcasGuardadas) => void,
    alFallar: (error: Error) => void,
  ): () => void;
  /** Como en las sesiones: se aplica de inmediato y se confirma cuando hay conexión. */
  crear(marca: Omit<MarcaAMano, 'id'>): Promise<void>;
  borrar(id: string): Promise<void>;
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

/** Evita que el teléfono se bloquee entre series. */
export interface Pantalla {
  /** Devuelve la función para soltarla; falla si el navegador no lo permite. */
  mantenerEncendida(): Promise<() => void>;
}

/** Aviso sonoro del fin del descanso. */
export interface Alarma {
  /** Debe llamarse desde un toque: iOS no deja sonar nada sin él. */
  preparar(): void;
  sonar(): void;
}

/** Preferencias de este dispositivo, no del usuario en la nube. */
export interface Preferencias {
  leer(clave: string): string | null;
  guardar(clave: string, valor: string): void;
}

export interface Portapapeles {
  copiar(texto: string): Promise<void>;
}

/** Copia de una sesión tomada antes de cambiarla o borrarla. */
export interface Respaldo<T = Sesion> {
  id: string;
  sesion: T;
  motivo: string;
  /** Cuándo se tomó (ISO 8601). */
  creado: string;
}

/** Las sesiones de un usuario vistas desde el servidor, para las herramientas de la IA. */
export interface Archivo<T extends { id: string }> {
  listar(): Promise<T[]>;
  obtener(id: string): Promise<T | null>;
  crear(sesion: Omit<T, 'id'>): Promise<string>;
  /** Guarda con su mismo id; si no existe, la vuelve a crear. */
  escribir(sesion: T): Promise<void>;
  borrar(id: string): Promise<void>;
  respaldar(sesion: T, motivo: string): Promise<string>;
  respaldos(): Promise<Respaldo<T>[]>;
}

export type ArchivoSesiones = Archivo<Sesion>;
export type ArchivoCrossfit = Archivo<SesionCrossfit>;
/** Las marcas a mano usan la misma forma: así también quedan respaldadas. */
export type ArchivoMarcas = Archivo<MarcaAMano>;

/** Todo lo que el servidor guarda de un usuario. */
export interface ArchivosDeUsuario {
  sesiones: ArchivoSesiones;
  crossfit: ArchivoCrossfit;
  marcas: ArchivoMarcas;
}

/** Dar acceso a un asistente de IA a las sesiones del usuario que ya entró. */
export interface ConexionAsistente {
  /** La que se pega en la IA para agregar el conector. */
  readonly direccion: string;
  /** Devuelve la dirección a la que hay que ir para terminar de autorizar. */
  completar(solicitud: string): Promise<string>;
}
