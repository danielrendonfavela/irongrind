/** Safari en iOS ignora `user-scalable=no`; el pellizco solo se frena en su evento propio. */
export function evitarZoom() {
  document.addEventListener('gesturestart', (evento) => {
    evento.preventDefault();
  });
}
