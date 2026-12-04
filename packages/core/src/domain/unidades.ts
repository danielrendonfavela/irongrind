export type Unidad = 'lb' | 'kg';

const KG_POR_LB = 0.45359237;

/** Una décima basta para leer una carga en el gym; más precisión solo agrega ruido. */
function redondearADecima(n: number): number {
  return Math.round(n * 10) / 10;
}

export function convertirPeso(peso: number, de: Unidad, a: Unidad): number {
  if (de === a) return redondearADecima(peso);
  const convertido = a === 'kg' ? peso * KG_POR_LB : peso / KG_POR_LB;
  return redondearADecima(convertido);
}
