import { nombreDeCatalogo } from './catalogo';
import {
  fueEscalado,
  type Bloque,
  type EjercicioCrossfit,
  type Resultado,
  type SesionCrossfit,
  type UnidadCantidad,
} from './crossfit';
import { claveEjercicio } from './historial';

/** 1 km y 1000 m son lo mismo; las millas no se convierten porque nadie las escribe en metros. */
const EQUIVALENCIAS: Partial<Record<UnidadCantidad, [UnidadCantidad, number]>> = {
  km: ['m', 1000],
  min: ['seg', 60],
};

function movimiento(ejercicio: EjercicioCrossfit, esquema: number[] | undefined): string {
  const [medida, factor] = EQUIVALENCIAS[ejercicio.medida] ?? [ejercicio.medida, 1];
  const cantidades = (ejercicio.cantidad ?? esquema ?? []).map((c) => c * factor);
  const iguales = new Set(cantidades).size === 1;
  const clave = claveEjercicio(nombreDeCatalogo(ejercicio.nombre));
  const cuanto = (iguales ? cantidades.slice(0, 1) : cantidades).join('-');
  const ronda = ejercicio.ronda ? ` ronda ${String(ejercicio.ronda)}` : '';
  return `${clave} ${cuanto} ${medida}${ronda}`;
}

/** Si no vienen dichas, son tantas como valores traiga la lista más larga ("21-15-9" son 3). */
function rondas(bloque: Bloque): number {
  const porEjercicio = bloque.ejercicios.map((e) => e.cantidad?.length ?? 1);
  return bloque.esquema?.length ?? bloque.rondas ?? Math.max(1, ...porEjercicio);
}

/** En un AMRAP o un EMOM el reloj es parte de lo que se pide; sin decirlo, un EMOM es cada minuto. */
function reloj({ formato, duracionSeg = 0, cadaSeg = 60 }: Bloque): string {
  if (formato === 'amrap') return String(duracionSeg);
  return formato === 'emom' ? `${String(duracionSeg)} cada ${String(cadaSeg)}` : '';
}

/**
 * Identidad de un workout: el formato, las rondas, el reloj y lo prescrito. No entran el nombre, el orden
 * de los ejercicios, los pesos, el time cap ni cómo se escaló: es el mismo WOD aunque cambien.
 */
export function firmaBloque(bloque: Bloque): string {
  const lista = (ejercicios: EjercicioCrossfit[], esquema?: number[]) =>
    ejercicios
      .map((e) => movimiento(e, esquema))
      .sort()
      .join(', ');
  return [
    bloque.formato,
    rondas(bloque),
    reloj(bloque),
    lista(bloque.buyIn),
    lista(bloque.ejercicios, bloque.esquema),
    lista(bloque.buyOut),
  ].join(' | ');
}

export interface OtraVez {
  /** Posición del bloque en la sesión consultada, desde 0. */
  bloque: number;
  sesionId: string;
  fecha: string;
  nombre?: string;
  resultado?: Resultado;
  escalado: boolean;
}

/** Las otras sesiones en las que se hizo alguno de los workouts de esta, la más reciente primero. */
export function otrasVeces(sesiones: SesionCrossfit[], actual: SesionCrossfit): OtraVez[] {
  const firmas = actual.bloques.map(firmaBloque);
  return sesiones
    .filter((s) => s.id !== actual.id)
    .sort((a, b) => b.fecha.localeCompare(a.fecha))
    .flatMap((s) =>
      s.bloques.flatMap((otro) => {
        const bloque = firmas.indexOf(firmaBloque(otro));
        if (bloque < 0) return [];
        return {
          bloque,
          sesionId: s.id,
          fecha: s.fecha,
          ...(s.nombre ? { nombre: s.nombre } : {}),
          ...(otro.resultado ? { resultado: otro.resultado } : {}),
          escalado: fueEscalado(otro),
        };
      }),
    );
}
