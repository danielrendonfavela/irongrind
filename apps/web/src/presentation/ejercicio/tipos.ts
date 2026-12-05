import type { RegistroSesion } from '@irongrind/core';

/** Aplica un cambio del dominio al registro en pantalla. */
export type Cambiar = (cambio: (actual: RegistroSesion) => RegistroSesion) => void;
