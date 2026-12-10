import type { Portapapeles } from '@irongrind/core';
import { useState } from 'react';
import { clases } from './clases';
import ui from './controles.module.css';

interface Props {
  portapapeles: Portapapeles;
  texto: string;
  etiqueta: string;
  copiado: string;
}

/** El propio botón dice si se pudo copiar. */
export function BotonCopiar({ portapapeles, texto, etiqueta, copiado }: Props) {
  const [estado, setEstado] = useState(etiqueta);
  return (
    <button
      className={clases(ui.boton, ui.chico)}
      onClick={() => {
        portapapeles.copiar(texto).then(
          () => {
            setEstado(copiado);
          },
          () => {
            setEstado('No se pudo copiar');
          },
        );
      }}
    >
      {estado}
    </button>
  );
}
