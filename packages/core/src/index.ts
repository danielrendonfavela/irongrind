export {
  ajustarSesion,
  borrarSesion,
  corregirRegistro,
  crearRutina,
  editarRutina,
  restaurarRespaldo,
} from './application/cambios';
export {
  historialEjercicio,
  resumirSesiones,
  type ResumenSesion,
  type VezAnterior,
} from './application/consultas';
export {
  corregirCrossfit,
  crearCrossfit,
  listarCrossfit,
  prepararCrossfit,
  verCrossfit,
} from './application/crossfit';
export {
  anotarMarca,
  corregirMarca,
  graficaDeEjercicio,
  listarRecords,
  verRecord,
} from './application/marcas';
export type { GraficaDeEjercicio } from './application/marcas';
export type {
  Alarma,
  ArchivoCrossfit,
  ArchivoMarcas,
  ArchivoSesiones,
  ArchivosDeUsuario,
  Respaldo,
  Autenticacion,
  ConexionAsistente,
  CrossfitGuardados,
  CrossfitRepository,
  MarcaRepository,
  MarcasGuardadas,
  Pantalla,
  SesionCreada,
  Portapapeles,
  Preferencias,
  SesionesGuardadas,
  SesionRepository,
  Usuario,
} from './application/puertos';
export { avanceEjercicio, ejercicioActual, type AvanceEjercicio } from './domain/avance';
export { calcularEstadisticas, type Estadisticas } from './domain/estadisticas';
export {
  claveEjercicio,
  maximoPrevio,
  seriesPrevias,
  sesionPorDefecto,
  ultimaVez,
  type SerieAnterior,
  type UltimaVez,
} from './domain/historial';
export {
  conAproximacion,
  conOtraSerie,
  ejercicioBorrador,
  medidaDe,
  sePuedeQuitar,
  sinSerie,
  type EjercicioBorrador,
  type RutinaBorrador,
  type SerieBorrador,
} from './domain/armarRutina';
export { sesionDesdeBorrador } from './application/rutinaAMano';
export {
  agregarSerie,
  alternarAlternativa,
  alternarOmitido,
  alternarPaso,
  alternarSerieHecha,
  anotarCierre,
  anotarEjercicio,
  crearRegistro,
  editarSerie,
  empezar,
  indiceAQuitar,
  obtenerRegistroEjercicio,
  quitarSerie,
  reabrir,
  terminar,
  type CambioSerie,
  type CierreSesion,
  type Lista,
} from './domain/registro';
export {
  estadoDeSesion,
  nombreEnUso,
  type EjercicioPlan,
  type Energia,
  type EstadoSesion,
  type Medida,
  type PlanSesion,
  type RegistroEjercicio,
  type RegistroSesion,
  type Rir,
  type SeriePlan,
  type SerieRegistrada,
  type Sesion,
} from './domain/sesion';
export { duracionMin, enPausa, pausar, reanudar, segundosActivos } from './domain/pausa';
export { descansoTras, etiquetasSeries, type Descanso } from './domain/siguientePaso';
export { convertirPeso, convertirTexto, pesoParaMostrar, type Unidad } from './domain/unidades';
export {
  documentoDeSesion,
  sesionDesdeDocumento,
  type DocumentoSesion,
} from './esquemas/documento';
export { sesionDesdeRack } from './esquemas/rack';
export {
  VERSION_ESQUEMA_SESION,
  planSesionSchema,
  sesionSchema,
  validar,
  type ResultadoValidacion,
} from './esquemas/sesion';
export { leerImportacion, type SesionNueva } from './application/leerImportacion';
export { instruccionesParaIA } from './esquemas/formatoParaIA';
export {
  buscarEnCatalogo,
  nombreDeCatalogo,
  CATALOGO,
  comoSeAnota,
  type EjercicioDeCatalogo,
  type TipoEjercicio,
} from './domain/catalogo';
export {
  cambiaPorRonda,
  DESCANSO,
  esDescanso,
  ejerciciosDeRonda,
  fueEscalado,
  repsTotales,
  type Bloque,
  type EjercicioCrossfit,
  type Formato,
  type Movimiento,
  type Resultado,
  type SesionCrossfit,
  type UnidadCantidad,
} from './domain/crossfit';
export { firmaBloque, otrasVeces, type OtraVez } from './domain/repetidos';
export {
  crossfitDesdeDocumento,
  crossfitSchema,
  documentoDeCrossfit,
  type DocumentoCrossfit,
} from './esquemas/crossfit';
export {
  cargaAl,
  lifts,
  MAXIMO_DE_REPS,
  maximoDe,
  progreso,
  ultimoRecord,
  type RecordNuevo,
  type Lift,
  type MarcaAMano,
  type Maximo,
  type PuntoDeProgreso,
} from './domain/records';
export { grupoDe, type Grupo } from './domain/grupos';
export { mejorMarca, type MejorMarca } from './domain/marcasWod';
export { documentoDeMarca, marcaDesdeDocumento, marcaSchema } from './esquemas/marca';
export { wods, type Intento, type Wod } from './domain/wods';
