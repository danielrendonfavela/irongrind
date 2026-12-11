import {
  cambiaPorRonda,
  ejerciciosDeRonda,
  esDescanso,
  type Bloque,
  type EjercicioCrossfit,
  type Formato,
  type Movimiento,
} from '@irongrind/core';
import { cantidad, lapso, pesos, restDelBloque, restEntreRondas } from './textos';

/** "50 Strict pull-up", "1 mi Run" o "21-15-9 Thruster · 95 lb". */
export function linea(ejercicio: EjercicioCrossfit, esquema?: number[]): string {
  if (esDescanso(ejercicio)) {
    return [ejercicio.nombre, cantidad(ejercicio)].filter(Boolean).join(' ');
  }
  const cuanto =
    ejercicio.medida === 'reps'
      ? (ejercicio.cantidad ?? esquema)?.join('-')
      : cantidad(ejercicio, esquema);
  const que = [cuanto, ejercicio.nombre].filter(Boolean).join(' ');
  return [que, pesos(ejercicio)].filter(Boolean).join(' · ');
}

function porTiempo({ esquema, rondas }: Bloque): string {
  if (esquema) return `${esquema.join('-')} por tiempo`;
  return rondas && rondas > 1 ? `${String(rondas)} rondas por tiempo` : 'Por tiempo';
}

function intervalos(bloque: Bloque): string {
  const { rondas, timeCapSeg } = bloque;
  const vueltas = cambiaPorRonda(bloque) ? 'rondas' : 'sets';
  const cuantas = rondas ? `${String(rondas)} ${vueltas}` : 'Intervalos';
  const deCuanto = timeCapSeg ? `${cuantas} de ${lapso(timeCapSeg)}` : cuantas;
  return bloque.cadaSeg ? `${deCuanto} · cada ${lapso(bloque.cadaSeg)}` : deCuanto;
}

const COMO_SE_JUEGA: Record<Formato, (bloque: Bloque) => (string | undefined)[]> = {
  for_time: (b) => [porTiempo(b), b.timeCapSeg ? `time cap ${lapso(b.timeCapSeg)}` : undefined],
  amrap: (b) => [
    b.duracionSeg ? `AMRAP ${lapso(b.duracionSeg)}` : 'AMRAP',
    'todas las rondas que puedas',
  ],
  emom: (b) => [
    b.duracionSeg ? `EMOM ${lapso(b.duracionSeg)}` : 'EMOM',
    `cada ${lapso(b.cadaSeg ?? 60)}`,
  ],
  tabata: (b) => [
    b.rondas ? `Tabata de ${String(b.rondas)} rondas` : 'Tabata',
    `${lapso(b.trabajoSeg ?? 20)} sí, ${lapso(b.descansoSeg ?? 10)} no`,
  ],
  intervalos: (b) => [intervalos(b)],
  fuerza: (b) => ['Fuerza', b.rondas ? `${String(b.rondas)} series` : undefined],
  otro: () => ['Formato libre'],
};

/** En una frase, cómo se hace: "5 rondas por tiempo · time cap 20 min". */
export function comoSeJuega(bloque: Bloque): string {
  return COMO_SE_JUEGA[bloque.formato](bloque)
    .filter((parte) => parte !== undefined)
    .join(' · ');
}

export interface Fila {
  cuanto: string;
  que: string;
  /** Para saber cuál se repite; ausente en un rest. */
  nombre?: string;
  nota?: string;
  /** Lo que se hizo en su lugar, si se escaló. */
  hecho?: string[];
}

export interface Parte {
  titulo?: string;
  /** La ronda que es, desde 1, cuando cada una cambia. */
  ronda?: number;
  filas: Fila[];
  /** Un rest que va después de esta parte. */
  rest?: string | undefined;
}

function cuantoDe(movimiento: Movimiento, esquema?: number[]): string {
  if (movimiento.medida !== 'reps') return cantidad(movimiento, esquema);
  return (movimiento.cantidad ?? esquema)?.join('-') ?? 'máx.';
}

const queEs = (m: Movimiento) => [m.nombre, pesos(m)].filter(Boolean).join(' · ');

function fila(ejercicio: EjercicioCrossfit, esquema?: number[]): Fila {
  if (esDescanso(ejercicio)) return { cuanto: '', que: linea(ejercicio) };
  const { nombre, nota, escalado } = ejercicio;
  return {
    cuanto: cuantoDe(ejercicio, esquema),
    que: queEs(ejercicio),
    nombre,
    ...(nota ? { nota } : {}),
    ...(escalado ? { hecho: escalado.map((m) => `${cuantoDe(m, esquema)} ${queEs(m)}`) } : {}),
  };
}

/** El WOD como en la pizarra: cada ejercicio en su renglón, y cada ronda completa si cambian. */
export function pizarra(bloque: Bloque): Parte[] {
  const { buyIn, ejercicios, buyOut, esquema } = bloque;
  const rest = restEntreRondas(bloque);
  const principales: Parte[] = cambiaPorRonda(bloque)
    ? Array.from({ length: bloque.rondas ?? 0 }, (_, i) => ({
        titulo: `Ronda ${String(i + 1)}`,
        ronda: i + 1,
        filas: ejerciciosDeRonda(bloque, i + 1).map((e) => fila(e, esquema)),
        rest: i + 1 < (bloque.rondas ?? 0) ? rest : undefined,
      }))
    : [
        {
          // Sin título se leerían como parte del buy-in.
          ...(buyIn.length > 0 ? { titulo: 'Luego' } : {}),
          filas: ejercicios.map((e) => fila(e, esquema)),
          rest: restDelBloque(bloque),
        },
      ];
  const extra = (titulo: string, lista: EjercicioCrossfit[]): Parte[] =>
    lista.length > 0 ? [{ titulo, filas: lista.map((e) => fila(e)) }] : [];
  return [...extra('Buy-in', buyIn), ...principales, ...extra('Buy-out', buyOut)];
}

/**
 * El ejercicio que más se repite en un chipper, como los wall walks entre estación y estación.
 * Se atenúa para que resalte lo que va cambiando.
 */
export function elQueSeRepite(partes: Parte[]): string | undefined {
  // Entre rondas, repetirse es lo normal: no hay nada que atenuar.
  if (partes.some((p) => p.ronda)) return undefined;
  const veces = new Map<string, number>();
  for (const { nombre } of partes.flatMap((p) => p.filas)) {
    if (nombre) veces.set(nombre, (veces.get(nombre) ?? 0) + 1);
  }
  const [primero, segundo] = [...veces].sort((a, b) => b[1] - a[1]);
  if (!primero || !segundo || primero[1] < 3 || primero[1] === segundo[1]) return undefined;
  return primero[0];
}

/** Las primeras filas, y cuántas quedaron fuera. */
export function recortar(partes: Parte[], limite: number): { partes: Parte[]; faltan: number } {
  const total = partes.reduce((suma, p) => suma + p.filas.length, 0);
  // Esconder un solo renglón ocupa lo mismo que mostrarlo.
  if (total <= limite + 1) return { partes, faltan: 0 };
  let quedan = limite;
  let faltan = 0;
  const recortadas = partes.flatMap((parte) => {
    const filas = parte.filas.slice(0, quedan);
    quedan -= filas.length;
    faltan += parte.filas.length - filas.length;
    if (filas.length === 0) return [];
    return [{ ...parte, filas, rest: filas.length < parte.filas.length ? undefined : parte.rest }];
  });
  return { partes: recortadas, faltan };
}
