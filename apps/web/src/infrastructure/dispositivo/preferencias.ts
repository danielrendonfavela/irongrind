import type { Preferencias } from '@irongrind/core';

/** localStorage puede fallar (modo privado, datos bloqueados): perder una preferencia no importa. */
export const preferencias: Preferencias = {
  leer(clave) {
    try {
      return localStorage.getItem(`irongrind.${clave}`);
    } catch {
      return null;
    }
  },
  guardar(clave, valor) {
    try {
      localStorage.setItem(`irongrind.${clave}`, valor);
    } catch {
      // Sin almacenamiento, la preferencia dura lo que dure la pestaña.
    }
  },
};
