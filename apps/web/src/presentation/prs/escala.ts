/* Las medidas de la gráfica, en las unidades de su viewBox (315 × 170). */

const IZQUIERDA = 56;
const DERECHA = 290;
const ARRIBA = 14;
const ABAJO = 140;
const PASOS = [5, 10, 20, 25, 50, 100, 200, 500];

export function escala(valores: number[]) {
  const menor = Math.min(...valores);
  const mayor = Math.max(...valores);
  // El primer paso con el que bastan cinco líneas.
  const paso = PASOS.find((p) => (mayor - menor) / p <= 3) ?? 1000;
  const desde = Math.max(0, Math.floor(menor / paso) * paso - paso);
  const hasta = Math.ceil(mayor / paso) * paso + (mayor % paso === 0 ? paso : 0);
  const guias = Array.from({ length: (hasta - desde) / paso + 1 }, (_, i) => desde + i * paso);

  const separacion = valores.length > 1 ? (DERECHA - IZQUIERDA) / (valores.length - 1) : 0;
  const x = (i: number) =>
    valores.length > 1 ? IZQUIERDA + i * separacion : (IZQUIERDA + DERECHA) / 2;
  const y = (valor: number) => ABAJO - ((valor - desde) / (hasta - desde)) * (ABAJO - ARRIBA);

  return { guias, x, y, ancho: separacion || DERECHA - IZQUIERDA };
}

/** Una curva suave que pasa por todos los puntos sin pasarse de ellos. */
export function trazo(puntos: [number, number][]): string {
  return puntos
    .map(([x, y], i) => {
      const anterior = puntos[i - 1];
      if (!anterior) return `M${String(x)} ${String(y)}`;
      const medio = String((anterior[0] + x) / 2);
      return `C${medio} ${String(anterior[1])} ${medio} ${String(y)} ${String(x)} ${String(y)}`;
    })
    .join(' ');
}
