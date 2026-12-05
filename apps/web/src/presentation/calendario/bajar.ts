/** Baja la hoja que contiene `origen` y, ya fuera de la vista, hace lo que se pidió. */
export function bajar(origen: Element, despues: () => void): void {
  const hoja = origen.closest('dialog');
  if (!hoja || 'saliendo' in hoja.dataset) return;
  hoja.dataset.saliendo = '';
  // Sin animación (movimiento reducido) la lista llega vacía y se sigue de inmediato.
  void Promise.all(hoja.getAnimations().map((a) => a.finished)).then(despues);
}
