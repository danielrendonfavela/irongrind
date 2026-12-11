import type { Bloque } from '@irongrind/core';
import { clases } from '../ui/clases';
import ui from '../ui/controles.module.css';
import styles from './Wods.module.css';
import { comoSeJuega, pizarra, type Parte } from './wodTextos';

/** El WOD completo, para no tener que abrirlo ni acordarse de qué traía. */
export function ContenidoWod({ bloque }: { bloque: Bloque }) {
  return (
    <>
      <span className={styles.como}>{comoSeJuega(bloque)}</span>
      {bloque.descripcion && <span className={ui.tenue}>{bloque.descripcion}</span>}
      <span className={styles.pizarra}>
        {pizarra(bloque).map((parte, i) => (
          <UnaParte key={i} parte={parte} />
        ))}
      </span>
    </>
  );
}

function UnaParte({ parte }: { parte: Parte }) {
  return (
    <>
      {parte.titulo && <span className={clases(ui.eyebrow, styles.titulo)}>{parte.titulo}</span>}
      {parte.filas.map((fila, i) => (
        <span key={i} className={styles.fila}>
          <b>{fila.cuanto}</b>
          <span>{fila.que}</span>
        </span>
      ))}
      {parte.rest && <span className={styles.rest}>{parte.rest}</span>}
    </>
  );
}
