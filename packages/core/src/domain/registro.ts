import { canonico } from './canonico';
import { reanudar } from './pausa';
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
      cantidad: s.cantidad,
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
  if (!marco) return actualizado;
  const corriendo = reanudar(actualizado, ahora);
  return corriendo.inicio ? corriendo : { ...corriendo, inicio: momento };
}

/**
 * El peso siempre viaja con su unidad: se guarda tal como se capturó, para no acumular
 * redondeos, y así no se puede interpretar en la unidad que tenía antes la serie.
 */
export type CambioSerie = { cantidad?: number | null; rir?: Rir | null } & (
  { peso?: never; unidad?: never } | { peso: number | null; unidad: Unidad }
);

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
      cantidad: ultima.cantidad,
      rir: null,
      hecha: false,
    };
    return { ...e, series: [...e.series, nueva] };
  });
}

/** La que se va al quitar una: la última pendiente, para no perder lo ya registrado. */
export function indiceAQuitar(series: SerieRegistrada[]): number {
  const pendiente = series.findLastIndex((s) => !s.hecha);
  return pendiente >= 0 ? pendiente : series.length - 1;
}

/** Quita la última serie pendiente; si todas están hechas, la última. Siempre deja una. */
export function quitarSerie(registro: RegistroSesion, ejercicioId: string): RegistroSesion {
  return conEjercicio(registro, ejercicioId, (e) => {
    if (e.series.length <= 1) return e;
    const quitar = indiceAQuitar(e.series);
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
  const corriendo = reanudar(registro, ahora);
  return { ...corriendo, inicio: corriendo.inicio ?? momento, fin: momento };
}

export function reabrir(registro: RegistroSesion): RegistroSesion {
  const { fin: _fin, ...abierto } = registro;
  return abierto;
}

/** `null` en `rpe` o `energia` borra lo que se había elegido. */
export interface CierreSesion {
  rpe?: number | null;
  energia?: Energia | null;
  molestias?: string;
  notas?: string;
}

export function anotarCierre(registro: RegistroSesion, cierre: CierreSesion): RegistroSesion {
  const { rpe, energia, ...textos } = cierre;
  const { rpe: rpeAnterior, energia: energiaAnterior, ...resto } = registro;
  const rpeFinal = (rpe === undefined ? rpeAnterior : rpe) ?? null;
  const energiaFinal = (energia === undefined ? energiaAnterior : energia) ?? null;
  return {
    ...resto,
    ...textos,
    ...(rpeFinal === null ? {} : { rpe: rpeFinal }),
    ...(energiaFinal === null ? {} : { energia: energiaFinal }),
  };
}

/** El usuario no ha anotado nada: ni series, ni notas, ni pesos distintos a los del plan. */
export function sinAnotaciones(plan: PlanSesion, registro: RegistroSesion): boolean {
  return canonico(registro) === canonico(crearRegistro(plan));
}
