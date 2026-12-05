const DURACION = 200;
const FUERA = { opacity: 0, transform: 'translateX(-24px)' };
const DENTRO = { opacity: 1, transform: 'none' };

const filas = (origen: Element) => origen.closest('section')?.querySelectorAll('tbody tr');
const quieto = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** La serie recién agregada entra desde un lado. Se llama justo después de agregarla. */
export function entrarUltima(origen: Element): void {
  if (quieto()) return;
  // En el siguiente cuadro la fila ya está pintada.
  requestAnimationFrame(() => {
    const todas = filas(origen);
    todas?.[todas.length - 1]?.animate([FUERA, DENTRO], { duration: DURACION, easing: 'ease-out' });
  });
}

/** La serie se desvanece y después se quita. Tocar de nuevo mientras sale no quita otra. */
export function salirFila(origen: Element, indice: number, despues: () => void): void {
  const fila = filas(origen)?.[indice];
  if (!(fila instanceof HTMLElement) || quieto()) {
    despues();
    return;
  }
  if ('saliendo' in fila.dataset) return;
  fila.dataset.saliendo = '';
  const salida = fila.animate([DENTRO, FUERA], { duration: DURACION, fill: 'forwards' });
  void salida.finished.then(() => {
    despues();
    // Las filas se reutilizan por posición: se limpia cuando ya muestra la que sigue.
    requestAnimationFrame(() => {
      salida.cancel();
      delete fila.dataset.saliendo;
    });
  });
}
