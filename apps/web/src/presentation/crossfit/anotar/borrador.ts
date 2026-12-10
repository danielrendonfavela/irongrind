import type {
  Bloque,
  EjercicioCrossfit,
  Formato,
  Movimiento,
  Resultado,
  SesionCrossfit,
} from '@irongrind/core';

/** Lo que se está escribiendo: un workout al que todavía le pueden faltar nombres. */
export type Borrador = Omit<SesionCrossfit, 'id'>;

export const movimientoVacio = (): Movimiento => ({
  nombre: '',
  medida: 'reps',
  unidadPeso: 'lb',
});

export const bloqueVacio = (formato: Formato = 'for_time'): Bloque => ({
  formato,
  buyIn: [],
  ejercicios: [movimientoVacio()],
  buyOut: [],
});

export const workoutVacio = (fecha: string): Borrador => ({
  fecha,
  personas: 1,
  bloques: [bloqueVacio()],
});

/** Cada formato pide otros datos, así que al cambiarlo solo se conservan los ejercicios. */
export function conFormato(bloque: Bloque, formato: Formato): Bloque {
  const { buyIn, ejercicios, buyOut } = bloque;
  return { formato, buyIn, ejercicios, buyOut };
}

/** Pone un campo opcional, o lo quita si quedó vacío: Firestore no acepta `undefined`. */
export function con<T extends object, K extends keyof T>(
  objeto: T,
  campo: K,
  valor: T[K] | undefined,
): T {
  const resto = Object.fromEntries(Object.entries(objeto).filter(([c]) => c !== campo)) as T;
  return valor === undefined || valor === '' ? resto : { ...resto, [campo]: valor };
}

/** "21-15-9" → [21, 15, 9]. La coma es decimal; lo que no es un número se ignora. */
export function leerLista(texto: string): number[] | undefined {
  const numeros = texto
    .split(/[^\d.,]+/)
    .map((parte) => Number(parte.replace(',', '.')))
    .filter((n) => Number.isFinite(n) && n > 0);
  return numeros.length > 0 ? numeros : undefined;
}

const conNombre = (m: Movimiento) => m.nombre.trim() !== '';

function limpiarEjercicios(ejercicios: EjercicioCrossfit[]): EjercicioCrossfit[] {
  return ejercicios.filter(conNombre).map((e) => {
    const partes = e.escalado?.filter(conNombre);
    return con(e, 'escalado', partes?.length ? partes : undefined);
  });
}

/** Un set que se quedó en cero no es un tiempo. */
function limpiarResultado(resultado: Resultado): Resultado {
  const tiempos = resultado.tiemposPorSetSeg?.filter((t) => t > 0);
  return con(resultado, 'tiemposPorSetSeg', tiempos?.length ? tiempos : undefined);
}

/** Quita los renglones que se quedaron sin nombre y los resultados en blanco. */
export function limpiar(borrador: Borrador): Borrador {
  return {
    ...borrador,
    bloques: borrador.bloques.map((b) => {
      const resultado = b.resultado && limpiarResultado(b.resultado);
      const hay = resultado && Object.keys(resultado).length > 0;
      return {
        ...con(b, 'resultado', hay ? resultado : undefined),
        buyIn: limpiarEjercicios(b.buyIn),
        ejercicios: limpiarEjercicios(b.ejercicios),
        buyOut: limpiarEjercicios(b.buyOut),
      };
    }),
  };
}
