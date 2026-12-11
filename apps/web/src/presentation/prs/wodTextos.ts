import { claveEjercicio, type Bloque, type EjercicioCrossfit, type Wod } from '@irongrind/core';
import { cantidad, datosDeResultado, nombresDeEjercicios, pesos } from '../crossfit/textos';

/** "50 Strict pull-up", "1 mi Run" o "21-15-9 Thruster · 95 lb". */
function linea(ejercicio: EjercicioCrossfit, esquema?: number[]): string {
  const cuanto =
    ejercicio.medida === 'reps'
      ? (ejercicio.cantidad ?? esquema)?.join('-')
      : cantidad(ejercicio, esquema);
  const que = [cuanto, ejercicio.nombre].filter(Boolean).join(' ');
  return [que, pesos(ejercicio)].filter(Boolean).join(' · ');
}

/** Todo lo que pide el WOD, un renglón por ejercicio. */
export function lineas({ buyIn, ejercicios, buyOut, esquema }: Bloque): string[] {
  return [
    ...buyIn.map((e) => `Buy-in: ${linea(e)}`),
    ...ejercicios.map((e) => (e.ronda ? `Ronda ${String(e.ronda)}: ` : '') + linea(e, esquema)),
    ...buyOut.map((e) => `Buy-out: ${linea(e)}`),
  ];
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
