import type {
  Energia,
  EjercicioPlan,
  PlanSesion,
  RegistroEjercicio,
  RegistroSesion,
  Rir,
  SerieRegistrada,
} from './sesion';
import type { Unidad } from './unidades';

/** Registro en blanco: cada serie arranca con el peso y las reps que prescribe el plan. */
export function crearRegistro(plan: PlanSesion): RegistroSesion {
  const ejercicios: Record<string, RegistroEjercicio> = {};
  for (const ejercicio of plan.ejercicios) {
    ejercicios[ejercicio.id] = registroInicial(ejercicio);
  }
  return {
    calentamiento: plan.calentamiento.map(() => false),
    cierre: plan.cierre.map(() => false),
    ejercicios,
    molestias: '',
    notas: '',
  };
}

function registroInicial(ejercicio: EjercicioPlan): RegistroEjercicio {
  return {
    usaAlternativa: false,
    omitido: false,
    nota: '',
    series: ejercicio.series.map((s) => ({
      aproximacion: s.aproximacion,
      extra: false,
      peso: s.peso,
      unidad: ejercicio.unidad,
      reps: s.reps,
      rir: null,
      hecha: false,
    })),
  };
}

export function obtenerRegistroEjercicio(
  registro: RegistroSesion,
  ejercicioId: string,
): RegistroEjercicio {
  const encontrado = registro.ejercicios[ejercicioId];
  if (!encontrado) throw new Error(`El registro no tiene el ejercicio "${ejercicioId}"`);
  return encontrado;
}

function conEjercicio(
  registro: RegistroSesion,
  ejercicioId: string,
  cambio: (actual: RegistroEjercicio) => RegistroEjercicio,
): RegistroSesion {
  const actual = obtenerRegistroEjercicio(registro, ejercicioId);
  return { ...registro, ejercicios: { ...registro.ejercicios, [ejercicioId]: cambio(actual) } };
}

function conSerie(
  registro: RegistroSesion,
  ejercicioId: string,
  indice: number,
  cambio: (actual: SerieRegistrada) => SerieRegistrada,
): RegistroSesion {
  return conEjercicio(registro, ejercicioId, (e) => {
    if (!e.series[indice])
      throw new Error(`No existe la serie ${String(indice)} de "${ejercicioId}"`);
    return { ...e, series: e.series.map((s, i) => (i === indice ? cambio(s) : s)) };
  });
}

/** Marca o desmarca una serie. Marcar la primera serie también inicia la sesión. */
export function alternarSerieHecha(
  registro: RegistroSesion,
  ejercicioId: string,
  indice: number,
  ahora: Date,
): RegistroSesion {
  const momento = ahora.toISOString();
  const actualizado = conSerie(registro, ejercicioId, indice, ({ hora: _hora, ...serie }) =>
    serie.hecha ? { ...serie, hecha: false } : { ...serie, hecha: true, hora: momento },
  );
  const marco = obtenerRegistroEjercicio(actualizado, ejercicioId).series[indice]?.hecha;
  return marco && !actualizado.inicio ? { ...actualizado, inicio: momento } : actualizado;
}

export interface CambioSerie {
  /** El peso se guarda en la unidad en que se capturó, para no acumular redondeos. */
  peso?: number | null;
  unidad?: Unidad;
  reps?: number | null;
  rir?: Rir | null;
}

export function editarSerie(
  registro: RegistroSesion,
  ejercicioId: string,
  indice: number,
  cambio: CambioSerie,
): RegistroSesion {
  return conSerie(registro, ejercicioId, indice, (serie) => ({ ...serie, ...cambio }));
}

/** Agrega una serie extra que copia la carga de la última. */
export function agregarSerie(registro: RegistroSesion, ejercicioId: string): RegistroSesion {
  return conEjercicio(registro, ejercicioId, (e) => {
    const ultima = e.series.at(-1);
    if (!ultima) throw new Error(`"${ejercicioId}" no tiene series que copiar`);
    const nueva: SerieRegistrada = {
      aproximacion: false,
      extra: true,
      peso: ultima.peso,
      unidad: ultima.unidad,
      reps: ultima.reps,
      rir: null,
      hecha: false,
    };
    return { ...e, series: [...e.series, nueva] };
  });
}

/** Quita la última serie pendiente; si todas están hechas, la última. Siempre deja una. */
export function quitarSerie(registro: RegistroSesion, ejercicioId: string): RegistroSesion {
  return conEjercicio(registro, ejercicioId, (e) => {
    if (e.series.length <= 1) return e;
    const pendiente = e.series.findLastIndex((s) => !s.hecha);
    const quitar = pendiente >= 0 ? pendiente : e.series.length - 1;
    return { ...e, series: e.series.filter((_, i) => i !== quitar) };
  });
}

export function alternarAlternativa(registro: RegistroSesion, ejercicioId: string): RegistroSesion {
  return conEjercicio(registro, ejercicioId, (e) => ({ ...e, usaAlternativa: !e.usaAlternativa }));
}

export function alternarOmitido(registro: RegistroSesion, ejercicioId: string): RegistroSesion {
  return conEjercicio(registro, ejercicioId, (e) => ({ ...e, omitido: !e.omitido }));
}

export function anotarEjercicio(
  registro: RegistroSesion,
  ejercicioId: string,
  nota: string,
): RegistroSesion {
  return conEjercicio(registro, ejercicioId, (e) => ({ ...e, nota }));
}

export type Lista = 'calentamiento' | 'cierre';

export function alternarPaso(
  registro: RegistroSesion,
  lista: Lista,
  indice: number,
): RegistroSesion {
  return { ...registro, [lista]: registro[lista].map((v, i) => (i === indice ? !v : v)) };
}

export function empezar(registro: RegistroSesion, ahora: Date): RegistroSesion {
  return registro.inicio ? registro : { ...registro, inicio: ahora.toISOString() };
}

export function terminar(registro: RegistroSesion, ahora: Date): RegistroSesion {
  const momento = ahora.toISOString();
  return { ...registro, inicio: registro.inicio ?? momento, fin: momento };
}

export function reabrir(registro: RegistroSesion): RegistroSesion {
  const { fin: _fin, ...abierto } = registro;
  return abierto;
}

export interface CierreSesion {
  rpe?: number;
  energia?: Energia;
  molestias?: string;
  notas?: string;
}

export function anotarCierre(registro: RegistroSesion, cierre: CierreSesion): RegistroSesion {
  return { ...registro, ...cierre };
}
