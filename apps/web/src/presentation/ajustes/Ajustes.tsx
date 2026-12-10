import type { Portapapeles } from '@irongrind/core';
import { BotonCopiar } from '../ui/BotonCopiar';
import { clases } from '../ui/clases';
import ui from '../ui/controles.module.css';
import styles from './Ajustes.module.css';

interface Props {
  portapapeles: Portapapeles;
  direccionAsistente: string;
  alImportar: () => void;
  alSalir: () => void;
}

export function Ajustes({ portapapeles, direccionAsistente, alImportar, alSalir }: Props) {
  return (
    <>
      <h1 className={ui.titulo2}>Ajustes</h1>
      <button className={ui.boton} onClick={alImportar}>
        Importar rutina
      </button>
      <section className={ui.tarjeta}>
        <h2 className={ui.eyebrow}>Conectar tu IA</h2>
        <p className={ui.tenue}>
          En tu IA, agrega un conector con esta dirección. Ella te traerá aquí para que des permiso.
        </p>
        <p className={styles.direccion}>{direccionAsistente}</p>
        <BotonCopiar
          portapapeles={portapapeles}
          texto={direccionAsistente}
          etiqueta="Copiar dirección"
          copiado="Dirección copiada"
        />
      </section>
      <button className={clases(ui.boton, ui.chico)} onClick={alSalir}>
        Salir de la cuenta
      </button>
    </>
  );
}
