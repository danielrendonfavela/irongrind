import { CATALOGO, nombreDeCatalogo } from './catalogo';
import { esDescanso, type Bloque, type Movimiento, type SesionCrossfit } from './crossfit';
import { claveEjercicio } from './historial';
import { nombreEnUso, type Sesion } from './sesion';
import { convertirPeso, type Unidad } from './unidades';

/* Récords de levantamientos. Todo en libras, que es como se cargan los discos del box. */

/** Una serie hecha con peso. */
export interface Marca {
  fecha: string;
  peso: number;
  reps: number;
  /** El id, si se anotó a mano: es la única que se puede borrar desde los récords. */
  aMano?: string;
}

/** Un PR anotado sin la sesión completa, tal como se guarda. */
export interface MarcaAMano {
  id: string;
  nombre: string;
  fecha: string;
  peso: number;
  unidad: Unidad;
  reps: number;
}

export interface Lift {
  clave: string;
  nombre: string;
  /** El peso es de cada mancuerna. */
  porMano: boolean;
  /** Falso en los de peso corporal: un porcentaje del lastre no dice nada. */
  conPorcentajes: boolean;
  marcas: Marca[];
}

interface Hallazgo {
  nombre: string;
  porMano: boolean;
  marca: Marca;
}

const enLibras = (peso: number, unidad: Unidad) =>
  Math.round(convertirPeso(peso, unidad, 'lb') * 10) / 10;

function delGym({ plan, registro }: Sesion): Hallazgo[] {
  return plan.ejercicios.flatMap((ejercicio) => {
    const anotado = registro.ejercicios[ejercicio.id];
    if (!anotado || ejercicio.medida !== 'reps') return [];
    const nombre = nombreEnUso(ejercicio, anotado);
    return anotado.series.flatMap((s) => {
      if (!s.hecha || s.aproximacion || !s.peso || !s.cantidad) return [];
      const marca = { fecha: plan.fecha, peso: enLibras(s.peso, s.unidad), reps: s.cantidad };
      return { nombre, porMano: ejercicio.porMano, marca };
    });
  });
}

const porMancuerna = (nombre: string) => /dumbbell|mancuerna/i.test(nombre);

function anotada({ id, nombre, fecha, peso, unidad, reps }: MarcaAMano): Hallazgo {
  const marca = { fecha, peso: enLibras(peso, unidad), reps, aMano: id };
  return { nombre, porMano: porMancuerna(nombre), marca };
}

/** Cada peso de la lista es una serie; si solo hay uno, vale para todas las cantidades. */
function seriesDe(movimiento: Movimiento, fecha: string, esquema?: number[]): Hallazgo[] {
  const { peso, nombre, unidadPeso, medida } = movimiento;
  const cantidades = movimiento.cantidad ?? esquema;
  if (!peso || !cantidades || medida !== 'reps') return [];
  const total = Math.max(peso.length, cantidades.length);
  return Array.from({ length: total }, (_, i) => ({
    nombre,
    porMano: porMancuerna(nombre),
    marca: {
      fecha,
      peso: enLibras(peso[i] ?? peso.at(-1) ?? 0, unidadPeso),
      reps: cantidades[i] ?? cantidades.at(-1) ?? 0,
    },
  }));
}

/** Lo que se hizo: si se escaló, cuenta eso y no lo que pedía el box. */
const hechos = (bloque: Bloque) =>
  [...bloque.buyIn, ...bloque.ejercicios, ...bloque.buyOut]
    .filter((e) => !esDescanso(e))
    .flatMap((e) => e.escalado ?? [e]);

/**
 * Varios movimientos seguidos con la misma barra: su peso es del conjunto, no de cada uno. Si cada
 * uno trae su propio peso son ejercicios aparte, como una sentadilla y un press el mismo día.
 */
function esComplex(bloque: Bloque): boolean {
  if (bloque.formato !== 'fuerza') return false;
  if (bloque.ejercicios.filter((e) => !esDescanso(e)).length < 2) return false;
  const cargas = hechos(bloque).flatMap((m) => (m.peso ? [m.peso.join('-')] : []));
  return new Set(cargas).size <= 1;
}

function delComplex(bloque: Bloque, fecha: string): Hallazgo[] {
  const movimientos = hechos(bloque);
  const nombre = movimientos.map((m) => nombreDeCatalogo(m.nombre)).join(' + ');
  const mejor = bloque.resultado?.mejorPeso;
  const pesos = movimientos.flatMap((m) => (m.peso ?? []).map((p) => enLibras(p, m.unidadPeso)));
  const peso = mejor ? enLibras(mejor.peso, mejor.unidad) : Math.max(0, ...pesos);
  if (!peso) return [];
  return [{ nombre, porMano: false, marca: { fecha, peso, reps: mejor?.reps ?? 1 } }];
}

function delBloque(bloque: Bloque, fecha: string): Hallazgo[] {
  if (esComplex(bloque)) return delComplex(bloque, fecha);
  const movimientos = hechos(bloque);
  const series = movimientos.flatMap((m) => seriesDe(m, fecha, bloque.esquema));
  const mejor = bloque.resultado?.mejorPeso;
  // El peso más alto del bloque solo se sabe de quién es cuando hay un único ejercicio.
  const nombres = new Set(movimientos.map((m) => claveEjercicio(nombreDeCatalogo(m.nombre))));
  const [unico] = movimientos;
  if (!mejor?.reps || nombres.size !== 1 || !unico) return series;
  const marca = { fecha, peso: enLibras(mejor.peso, mejor.unidad), reps: mejor.reps };
  // Si esa serie ya está anotada, repetirla la mostraría dos veces.
  const yaEsta = series.some((s) => s.marca.peso === marca.peso && s.marca.reps === marca.reps);
  if (yaEsta) return series;
  return [...series, { nombre: unico.nombre, porMano: porMancuerna(unico.nombre), marca }];
}

const DE_PESO_CORPORAL = new Set(
  CATALOGO.filter((e) => e.tipo === 'reps').map((e) => claveEjercicio(e.nombre)),
);

/** Cada ejercicio con peso, del gym o del box, por orden alfabético. Cada variante va aparte. */
export function lifts(
  sesiones: Sesion[],
  workouts: SesionCrossfit[],
  aMano: MarcaAMano[] = [],
): Lift[] {
  const hallazgos = [
    ...sesiones.flatMap(delGym),
    ...aMano.map(anotada),
    ...workouts.flatMap((w) => w.bloques.flatMap((b) => delBloque(b, w.fecha))),
  ];
  const porClave = new Map<string, Lift>();
  for (const { nombre, porMano, marca } of hallazgos) {
    const comoSeLlama = nombreDeCatalogo(nombre);
    const clave = claveEjercicio(comoSeLlama);
    const lift = porClave.get(clave) ?? {
      clave,
      nombre: comoSeLlama,
      porMano: false,
      conPorcentajes: !DE_PESO_CORPORAL.has(clave),
      marcas: [],
    };
    porClave.set(clave, {
      ...lift,
      porMano: lift.porMano || porMano,
      marcas: [...lift.marcas, marca],
    });
  }
  return [...porClave.values()].sort((a, b) => a.nombre.localeCompare(b.nombre));
}

/** Con más reps el cálculo se aleja demasiado de la realidad. */
export const MAXIMO_DE_REPS = 10;

/** Fórmula de Epley. Una sola rep no se estima: es el peso. */
function estimado1RM(peso: number, reps: number): number {
  return reps === 1 ? peso : peso * (1 + reps / 30);
}

const aMultiploDe5 = (peso: number) => Math.round(peso / 5) * 5;

export interface Maximo {
  valor: number;
  /** Se levantó de verdad una vez, no es un cálculo. */
  probado: boolean;
  /** La serie de la que sale. */
  marca: Marca;
}

const mayor = (marcas: Marca[], valor: (m: Marca) => number): Marca | undefined =>
  [...marcas].sort((a, b) => valor(b) - valor(a) || b.fecha.localeCompare(a.fecha))[0];

/**
 * El 1RM probado manda sobre el estimado, salvo que alguna serie haya movido más peso: entonces
 * aquella no era el máximo. `null` si todas las series son de más de 10 reps.
 */
export function maximoDe(marcas: Marca[]): Maximo | null {
  const utiles = marcas.filter((m) => m.reps >= 1 && m.reps <= MAXIMO_DE_REPS);
  const unica = mayor(
    utiles.filter((m) => m.reps === 1),
    (m) => m.peso,
  );
  if (unica && marcas.every((m) => m.peso <= unica.peso)) {
    return { valor: unica.peso, probado: true, marca: unica };
  }
  const mejor = mayor(utiles, (m) => estimado1RM(m.peso, m.reps));
  if (!mejor) return null;
  return { valor: aMultiploDe5(estimado1RM(mejor.peso, mejor.reps)), probado: false, marca: mejor };
}

/** Cuánto cargar a un porcentaje del máximo, en múltiplos de 5 lb. */
export function cargaAl(maximo: number, porcentaje: number): number {
  return aMultiploDe5((maximo * porcentaje) / 100);
}

export interface PuntoDeProgreso extends Maximo {
  fecha: string;
}

/** El máximo que mostró cada día, del más antiguo al más reciente. */
export function progreso(marcas: Marca[]): PuntoDeProgreso[] {
  const fechas = [...new Set(marcas.map((m) => m.fecha))].sort();
  return fechas.flatMap((fecha) => {
    const maximo = maximoDe(marcas.filter((m) => m.fecha === fecha));
    return maximo ? { ...maximo, fecha } : [];
  });
}

export interface RecordNuevo {
  lift: Lift;
  maximo: PuntoDeProgreso;
  /** Cuántas libras subió respecto al récord anterior. */
  mejora: number;
}

/** El récord superado más reciente desde esa fecha. El primer registro de algo no supera nada. */
export function ultimoRecord(todos: Lift[], desde: string): RecordNuevo | null {
  const superados = todos.flatMap((lift) => {
    let mejor: number | undefined;
    return progreso(lift.marcas).flatMap((maximo) => {
      const antes = mejor;
      mejor = Math.max(antes ?? 0, maximo.valor);
      if (antes === undefined || maximo.valor <= antes || maximo.fecha < desde) return [];
      return { lift, maximo, mejora: maximo.valor - antes };
    });
  });
  superados.sort((a, b) => b.maximo.fecha.localeCompare(a.maximo.fecha) || b.mejora - a.mejora);
  return superados[0] ?? null;
}

export interface DiaDeSeries {
  fecha: string;
  /** El peso más alto que se movió ese día, no el 1RM estimado. */
  maximo: number;
  series: Pick<Marca, 'peso' | 'reps'>[];
}

/** Las series de cada día, del más antiguo al más reciente, en el orden en que llegan. */
export function porDia(marcas: Marca[]): DiaDeSeries[] {
  const fechas = [...new Set(marcas.map((m) => m.fecha))].sort();
  return fechas.map((fecha) => {
    const series = marcas
      .filter((m) => m.fecha === fecha)
      .map(({ peso, reps }) => ({ peso, reps }));
    return { fecha, maximo: Math.max(...series.map((s) => s.peso)), series };
  });
}
