import {
  cambiaPorRonda,
  repsTotales,
  type Bloque,
  type Formato,
  type Movimiento,
  type Resultado,
  type SesionCrossfit,
} from '@irongrind/core';
import { reloj } from '../formato';

const FORMATOS: Record<Formato, string> = {
  for_time: 'For time',
  amrap: 'AMRAP',
  emom: 'EMOM',
  tabata: 'Tabata',
  intervalos: 'Intervalos',
  fuerza: 'Fuerza',
  otro: 'Otro',
};

export const tituloWorkout = (workout: SesionCrossfit): string => workout.nombre ?? 'CrossFit';

export function conQuien(personas: number): string {
  if (personas === 1) return 'Solo';
  return personas === 2 ? 'En parejas' : `En equipo de ${String(personas)}`;
}

/** "10 min", "20 s" o "1:30 min". */
function lapso(segundos: number): string {
  if (segundos < 60) return `${String(segundos)} s`;
  return `${segundos % 60 ? reloj(segundos) : String(segundos / 60)} min`;
}

function rondas(bloque: Bloque): string | undefined {
  const { formato, esquema, rondas: cuantas } = bloque;
  if (esquema) return `Rondas ${esquema.join('-')}`;
  if (!cuantas) return undefined;
  const propias = { fuerza: ['serie', 'series'], intervalos: ['set', 'sets'] }[formato as string];
  // Si cada una trae su ejercicio, se les dice rondas en cualquier formato.
  const [una, varias] = (!cambiaPorRonda(bloque) && propias) || ['ronda', 'rondas'];
  return `${String(cuantas)} ${(cuantas === 1 ? una : varias) ?? ''}`;
}

/** El formato y sus ajustes, cada uno por separado: "For time", "Time cap 35 min". */
export function ajustes(bloque: Bloque): string[] {
  const con = (segundos: number | undefined, prefijo: string) =>
    segundos ? `${prefijo}${lapso(segundos)}` : undefined;
  return [
    FORMATOS[bloque.formato],
    rondas(bloque),
    con(bloque.cadaSeg, 'Cada '),
    con(bloque.duracionSeg, ''),
    con(bloque.trabajoSeg, 'Trabajo '),
    con(bloque.descansoSeg, 'Descanso '),
    con(bloque.timeCapSeg, 'Time cap '),
  ].filter((texto) => texto !== undefined);
}

/** "9-7-5 reps". Un movimiento sin cantidad sigue el esquema del bloque, si lo hay. */
export function cantidad(movimiento: Movimiento, esquema?: number[]): string {
  const valores = movimiento.cantidad ?? esquema;
  if (!valores) return '';
  const medida = movimiento.medida === 'seg' ? 's' : movimiento.medida;
  const una = medida === 'reps' && valores.length === 1 && valores[0] === 1;
  return `${valores.join('-')} ${una ? 'rep' : medida}`;
}

/** "115 lb", o todos los de una subida: "65 · 75 · 85 lb". */
export function pesos({ peso, unidadPeso }: Movimiento): string {
  return peso ? `${peso.join(' · ')} ${unidadPeso}` : '';
}

export interface Dato {
  etiqueta: string;
  valor: string;
}

function marcaDeRondas(resultado: Resultado): Dato | undefined {
  const { rondas: completas, reps } = resultado;
  if (completas === undefined) {
    const total = repsTotales(resultado);
    return total === undefined ? undefined : { etiqueta: 'Reps totales', valor: String(total) };
  }
  const extra = reps ? ` + ${String(reps)} reps` : '';
  const palabra = completas === 1 ? 'ronda' : 'rondas';
  return { etiqueta: 'Tus rondas', valor: `${String(completas)} ${palabra}${extra}` };
}

function marcaDePeso({ mejorPeso }: Resultado): Dato | undefined {
  if (!mejorPeso) return undefined;
  const { peso, unidad, reps } = mejorPeso;
  const veces = reps ? ` × ${String(reps)}` : '';
  return { etiqueta: 'Peso más alto', valor: `${String(peso)} ${unidad}${veces}` };
}

/** Lo que se anotó del resultado; todo es opcional, así que puede venir vacío. */
export function datosDeResultado(resultado: Resultado): Dato[] {
  const { tiempoSeg, tiemposPorSetSeg, repsPorRonda, llegoHasta, texto } = resultado;
  return [
    tiempoSeg ? { etiqueta: 'Tu tiempo', valor: reloj(tiempoSeg) } : undefined,
    tiemposPorSetSeg && {
      etiqueta: 'Tiempo de cada set',
      valor: tiemposPorSetSeg.map(reloj).join(' · '),
    },
    marcaDeRondas(resultado),
    repsPorRonda && { etiqueta: 'Reps de cada ronda', valor: repsPorRonda.join(' · ') },
    marcaDePeso(resultado),
    llegoHasta ? { etiqueta: 'No terminaste, llegaste hasta', valor: llegoHasta } : undefined,
    texto ? { etiqueta: 'Resultado', valor: texto } : undefined,
  ].filter((dato) => dato !== undefined);
}

export function notasDeResultado({ aproximado, pasadoDelCap }: Resultado): string[] {
  return [aproximado && 'Aproximado', pasadoDelCap && 'Pasado el time cap'].filter(
    (nota) => typeof nota === 'string',
  );
}

/** Los ejercicios de un bloque en una línea, sin repetir nombres. */
export function nombresDeEjercicios({ buyIn, ejercicios, buyOut }: Bloque): string {
  return [...new Set([...buyIn, ...ejercicios, ...buyOut].map((e) => e.nombre))].join(', ');
}
