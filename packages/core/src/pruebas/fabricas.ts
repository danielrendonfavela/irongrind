import type { Bloque, SesionCrossfit } from '../domain/crossfit';
import { crearRegistro } from '../domain/registro';
import type { EjercicioPlan, PlanSesion, Sesion } from '../domain/sesion';

/** Datos de prueba con la forma de una sesión real: aproximaciones, mancuernas y máquina. */

export function ejercicio(id: string, cambios: Partial<EjercicioPlan> = {}): EjercicioPlan {
  return {
    id,
    bloque: id.toUpperCase(),
    nombre: `Ejercicio ${id}`,
    medida: 'reps',
    unidad: 'lb',
    porMano: false,
    porLado: false,
    descansoSeg: 90,
    series: [
      { aproximacion: false, peso: 40, cantidad: 10 },
      { aproximacion: false, peso: 45, cantidad: 10 },
    ],
    ...cambios,
  };
}

export function plan(cambios: Partial<PlanSesion> = {}): PlanSesion {
  return {
    fecha: '2026-12-03',
    titulo: 'Bisagra, jalón vertical y prensa',
    calentamiento: ['5 min de bici', 'Movilidad de cadera'],
    ejercicios: [
      ejercicio('a', {
        nombre: 'Peso muerto rumano con mancuernas',
        porMano: true,
        descansoSeg: 120,
        series: [
          { aproximacion: true, peso: 20, cantidad: 8 },
          { aproximacion: false, peso: 40, cantidad: 10 },
          { aproximacion: false, peso: 45, cantidad: 10 },
        ],
      }),
      ejercicio('b', { nombre: 'Jalón al pecho', alternativa: 'Dominadas asistidas' }),
      ejercicio('c', { nombre: 'Farmer carry', porMano: true }),
    ],
    cierre: ['Estiramiento de femoral'],
    ...cambios,
  };
}

export function sesion(id = 's1', cambiosPlan: Partial<PlanSesion> = {}): Sesion {
  const p = plan(cambiosPlan);
  return { id, plan: p, registro: crearRegistro(p) };
}

export function bloqueCrossfit(cambios: Partial<Bloque> = {}): Bloque {
  return {
    formato: 'for_time',
    buyIn: [],
    ejercicios: [{ nombre: 'Burpee', cantidad: [50], medida: 'reps', unidadPeso: 'lb' }],
    buyOut: [],
    ...cambios,
  };
}

export function crossfit(id: string, cambios: Partial<SesionCrossfit> = {}): SesionCrossfit {
  return { id, fecha: '2026-12-09', personas: 1, bloques: [bloqueCrossfit()], ...cambios };
}
