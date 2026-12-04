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

/** Convierte las cargas escritas dentro de un texto: "40–50 lb por mano" → "18.1–22.7 kg por mano". */
export function convertirTexto(texto: string, de: Unidad, a: Unidad): string {
  if (de === a) return texto;
  return texto.replace(
    /(\d+(?:[.,]\d+)?)(?:\s*[–-]\s*(\d+(?:[.,]\d+)?))?\s*(lb|kg)\b/gi,
    (_todo, desde: string, hasta: string | undefined, unidad: string) => {
      const convertir = (n: string) =>
        String(pesoParaMostrar(Number(n.replace(',', '.')), unidad.toLowerCase() as Unidad, a));
      const rango = hasta === undefined ? '' : `–${convertir(hasta)}`;
      return `${convertir(desde)}${rango} ${a}`;
    },
  );
}
