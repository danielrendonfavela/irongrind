import type { Portapapeles } from '@irongrind/core';

export const portapapeles: Portapapeles = {
  copiar: (texto) => navigator.clipboard.writeText(texto),
};
