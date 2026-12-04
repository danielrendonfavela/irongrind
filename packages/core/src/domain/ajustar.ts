import { canonico } from './canonico';
import { claveEjercicio } from './historial';
import { crearRegistro } from './registro';
import type {
  EjercicioPlan,
  PlanSesion,
  RegistroEjercicio,
  RegistroSesion,
  Sesion,
} from './sesion';

export interface Ajuste {
  registro: RegistroSesion;
  /** Ejercicios con series hechas o notas que no tienen lugar en el plan nuevo. */
  perdidos: string[];
}

/**
 * Cambia el plan de una sesión conservando lo que ya se hizo. Los ejercicios se reconocen por su
 * nombre: si siguen iguales conservan todo; si cambia su prescripción conservan las series hechas
 * y la nota; los que desaparecen o se sustituyen pierden lo anotado.
 */
export function ajustarPlan({ plan, registro }: Sesion, nuevo: PlanSesion): Ajuste {
  const base = crearRegistro(nuevo);
  const ejercicios = { ...base.ejercicios };
  const sinUsar = new Set(plan.ejercicios);
  for (const ejercicio of nuevo.ejercicios) {
    const anterior = buscar([...sinUsar], ejercicio);
    const anotado = anterior && registro.ejercicios[anterior.id];
    const enBlanco = base.ejercicios[ejercicio.id];
    if (!anterior || !anotado || !enBlanco) continue;
    sinUsar.delete(anterior);
    ejercicios[ejercicio.id] = mismoContenido(anterior, ejercicio)
      ? anotado
      : conservarHecho(anotado, enBlanco);
  }
  const perdidos = [...sinUsar]
    .filter((e) => tieneAlgo(registro.ejercicios[e.id]))
    .map((e) => e.nombre);
  return {
    registro: {
      ...registro,
      ejercicios,
      calentamiento: marcas(plan.calentamiento, registro.calentamiento, nuevo.calentamiento),
      cierre: marcas(plan.cierre, registro.cierre, nuevo.cierre),
    },
    perdidos,
  };
}

/** El del mismo nombre; si hay varios, el que además conserva el id. */
function buscar(candidatos: EjercicioPlan[], ejercicio: EjercicioPlan): EjercicioPlan | undefined {
  const clave = claveEjercicio(ejercicio.nombre);
  const iguales = candidatos.filter((c) => claveEjercicio(c.nombre) === clave);
  return iguales.find((c) => c.id === ejercicio.id) ?? iguales[0];
}

/** Mismo ejercicio y misma prescripción, esté donde esté en la sesión. */
function mismoContenido(a: EjercicioPlan, b: EjercicioPlan): boolean {
  return canonico({ ...a, id: '', bloque: '' }) === canonico({ ...b, id: '', bloque: '' });
}

function conservarHecho(
  anotado: RegistroEjercicio,
  enBlanco: RegistroEjercicio,
): RegistroEjercicio {
  const hechas = anotado.series.filter((s) => s.hecha);
  return {
    ...enBlanco,
    nota: anotado.nota,
    usaAlternativa: anotado.usaAlternativa,
    series: [...hechas, ...enBlanco.series.slice(hechas.length)],
  };
}

function tieneAlgo(registro: RegistroEjercicio | undefined): boolean {
  return !!registro && (registro.nota !== '' || registro.series.some((s) => s.hecha));
}

function marcas(antes: string[], hechos: boolean[], despues: string[]): boolean[] {
  return despues.map((paso) => hechos[antes.indexOf(paso)] ?? false);
}
