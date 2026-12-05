/** Une clases de CSS Modules, saltando las que no apliquen. */
export function clases(...nombres: (string | false | undefined)[]): string {
  return nombres.filter(Boolean).join(' ');
}
