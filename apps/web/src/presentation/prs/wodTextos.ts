import {
  cambiaPorRonda,
  claveEjercicio,
  ejerciciosDeRonda,
  type Bloque,
  type MejorMarca,
  type Wod,
} from '@irongrind/core';
import { linea } from '../crossfit/pizarra';
import {
  datosDeResultado,
  nombresDeEjercicios,
  restDelBloque,
  restEntreRondas,
} from '../crossfit/textos';
import { reloj } from '../formato';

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
export function marcaDe({ resultado, timeCapSeg }: Bloque): string {
  const dato = resultado && datosDeResultado(resultado, timeCapSeg)[0];
  if (!dato) return 'Sin resultado';
  const texto = dato.valor === resultado.llegoHasta ? `Hasta ${dato.valor}` : dato.valor;
  // Pasado el cap sin tiempo medido ya se dice con el "+".
  return resultado.aproximado && !resultado.pasadoDelCap ? `${texto} aprox.` : texto;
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
