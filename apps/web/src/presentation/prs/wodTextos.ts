import {
  cambiaPorRonda,
  claveEjercicio,
  ejerciciosDeRonda,
  esDescanso,
  type Bloque,
  type EjercicioCrossfit,
  type Wod,
} from '@irongrind/core';
import {
  cantidad,
  datosDeResultado,
  nombresDeEjercicios,
  pesos,
  restDelBloque,
  restEntreRondas,
} from '../crossfit/textos';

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
