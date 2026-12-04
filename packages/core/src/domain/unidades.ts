export type Unidad = 'lb' | 'kg';

const KG_POR_LB = 0.45359237;

export function convertirPeso(peso: number, de: Unidad, a: Unidad): number {
  if (de === a) return peso;
  return a === 'kg' ? peso * KG_POR_LB : peso / KG_POR_LB;
}

/** Una décima basta para leer una carga en el gym; más precisión solo agrega ruido. */
export function pesoParaMostrar(peso: number, de: Unidad, a: Unidad): number {
  return Math.round(convertirPeso(peso, de, a) * 10) / 10;
}
