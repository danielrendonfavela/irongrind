import {
  cambiaPorRonda,
  claveEjercicio,
  ejerciciosDeRonda,
  esDescanso,
  type Bloque,
  type EjercicioCrossfit,
  type Formato,
  type MejorMarca,
  type Wod,
} from '@irongrind/core';
import {
  cantidad,
  datosDeResultado,
  lapso,
  nombresDeEjercicios,
  pesos,
  restDelBloque,
  restEntreRondas,
} from '../crossfit/textos';
import { reloj } from '../formato';

/** "50 Strict pull-up", "1 mi Run" o "21-15-9 Thruster · 95 lb". */
function linea(ejercicio: EjercicioCrossfit, esquema?: number[]): string {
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

/** Todo lo que pide el WOD, un renglón por ejercicio. */
export function lineas(bloque: Bloque): string[] {
  const { buyIn, buyOut } = bloque;
  return [
    ...buyIn.map((e) => `Buy-in: ${linea(e)}`),
    ...principales(bloque),
    ...buyOut.map((e) => `Buy-out: ${linea(e)}`),
  ];
}

/** Si las rondas cambian, un renglón por ronda con todo lo que trae. */
function principales(bloque: Bloque): string[] {
  const { ejercicios, esquema } = bloque;
  if (!cambiaPorRonda(bloque)) {
    const rest = restDelBloque(bloque);
    return [...ejercicios.map((e) => linea(e, esquema)), ...(rest ? [rest] : [])];
  }
  const rest = restEntreRondas(bloque);
  return Array.from({ length: bloque.rondas ?? 0 }, (_, i) => {
    const partes = ejerciciosDeRonda(bloque, i + 1).map((e) => linea(e, esquema));
    const ronda = `Ronda ${String(i + 1)}: ${partes.join(' + ')}`;
    return rest && i > 0 ? [rest, ronda] : [ronda];
  }).flat();
}

function porTiempo({ esquema, rondas }: Bloque): string {
  if (esquema) return `${esquema.join('-')} por tiempo`;
  return rondas && rondas > 1 ? `${String(rondas)} rondas por tiempo` : 'Por tiempo';
}

function intervalos(bloque: Bloque): string {
  const { rondas, timeCapSeg } = bloque;
  const vueltas = cambiaPorRonda(bloque) ? 'rondas' : 'sets';
  const cuantas = rondas ? `${String(rondas)} ${vueltas}` : 'Intervalos';
  return timeCapSeg ? `${cuantas} de ${lapso(timeCapSeg)}` : cuantas;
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
  fuerza: () => ['Fuerza'],
  otro: () => ['Formato libre'],
};

/** En una frase, cómo se hace: "5 rondas por tiempo · time cap 20 min". */
export function comoSeJuega(bloque: Bloque): string {
  return COMO_SE_JUEGA[bloque.formato](bloque)
    .filter((parte) => parte !== undefined)
    .join(' · ');
}

interface Fila {
  cuanto: string;
  que: string;
}

export interface Parte {
  titulo?: string;
  filas: Fila[];
  /** Un rest que va después de esta parte. */
  rest?: string | undefined;
}

function fila(ejercicio: EjercicioCrossfit, esquema?: number[]): Fila {
  if (esDescanso(ejercicio)) return { cuanto: '', que: linea(ejercicio) };
  const cuanto =
    ejercicio.medida === 'reps'
      ? ((ejercicio.cantidad ?? esquema)?.join('-') ?? 'máx.')
      : cantidad(ejercicio, esquema);
  return { cuanto, que: [ejercicio.nombre, pesos(ejercicio)].filter(Boolean).join(' · ') };
}

/** El WOD como en la pizarra: cada ejercicio en su renglón, y cada ronda completa si cambian. */
export function pizarra(bloque: Bloque): Parte[] {
  const { buyIn, ejercicios, buyOut, esquema } = bloque;
  const rest = restEntreRondas(bloque);
  const principales: Parte[] = cambiaPorRonda(bloque)
    ? Array.from({ length: bloque.rondas ?? 0 }, (_, i) => ({
        titulo: `Ronda ${String(i + 1)}`,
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

/** "2:10 más rápido", "+1 ronda" o "+12 reps". */
export function textoDeMejora({ cuanto, de }: NonNullable<MejorMarca['mejora']>): string {
  if (de === 'tiempo') return `${reloj(cuanto)} más rápido`;
  const unidad = de === 'rondas' && cuanto === 1 ? 'ronda' : de;
  return `+${String(cuanto)} ${unidad}`;
}

/** Sin nombre, lo reconocen sus ejercicios. */
export function tituloWod(wod: Wod): string {
  return wod.nombre ?? nombresDeEjercicios(wod.intentos[0].bloque);
}

/** Cómo salió, en pocas palabras. */
export function marcaDe({ resultado }: Bloque): string {
  const dato = resultado && datosDeResultado(resultado)[0];
  if (!dato) return 'Sin resultado';
  const texto = dato.valor === resultado.llegoHasta ? `Hasta ${dato.valor}` : dato.valor;
  return resultado.aproximado ? `${texto} aprox.` : texto;
}

function textoDeBusqueda(wod: Wod): string {
  const partes = wod.intentos.flatMap(({ sesion, bloque }) => {
    const todos = [...bloque.buyIn, ...bloque.ejercicios, ...bloque.buyOut];
    const nombres = todos.flatMap((e) => [e.nombre, ...(e.escalado ?? []).map((p) => p.nombre)]);
    return [sesion.nombre ?? '', ...nombres];
  });
  return claveEjercicio(partes.join(' '));
}

/** Cada palabra escrita tiene que estar en un nombre o un ejercicio, en cualquier orden. */
export function buscarWods(lista: Wod[], busqueda: string): Wod[] {
  const palabras = claveEjercicio(busqueda).split(' ');
  return lista.filter((wod) => {
    const texto = textoDeBusqueda(wod);
    return palabras.every((p) => texto.includes(p));
  });
}
