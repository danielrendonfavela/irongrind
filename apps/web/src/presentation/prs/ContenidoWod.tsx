import type { Bloque } from '@irongrind/core';
import { ajustes } from '../crossfit/textos';
import ui from '../ui/controles.module.css';
import styles from './Wods.module.css';
import { lineas } from './wodTextos';

/** El WOD completo, para no tener que abrirlo ni acordarse de qué traía. */
export function ContenidoWod({ bloque }: { bloque: Bloque }) {
  return (
    <>
      <span className={ui.eyebrow}>{ajustes(bloque).join(' · ')}</span>
      {bloque.descripcion && <span className={styles.linea}>{bloque.descripcion}</span>}
      {lineas(bloque).map((linea, i) => (
        <span key={i} className={styles.linea}>
          {linea}
        </span>
      ))}
    </>
  );
}
