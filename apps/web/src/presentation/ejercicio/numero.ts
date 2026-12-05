/** Lo que se teclea en un campo: coma o punto decimal; vacío o inválido es "sin dato". */
export function leerNumero(texto: string, entero: boolean): number | null {
  const limpio = texto.trim().replace(',', '.');
  if (limpio === '') return null;
  const n = Number(limpio);
  if (!Number.isFinite(n) || n < 0) return null;
  return entero ? Math.round(n) : n;
}
