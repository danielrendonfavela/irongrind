import type { Bloque } from '@irongrind/core';
import { ListaEjercicios } from '../crossfit/ListaEjercicios';
import { comoSeJuega, pizarra } from '../crossfit/pizarra';
import ui from '../ui/controles.module.css';
import styles from './Wods.module.css';

/** El WOD completo, para no tener que abrirlo ni acordarse de qué traía. */
export function ContenidoWod({ bloque, limite }: { bloque: Bloque; limite?: number }) {
  // Lo escalado es de cada intento, no del WOD.
  const partes = pizarra(bloque).map((p) => ({
    ...p,
    filas: p.filas.map(({ hecho: _hecho, ...fila }) => fila),
  }));
  return (
    <>
      <span className={styles.como}>{comoSeJuega(bloque)}</span>
      {bloque.descripcion && <span className={ui.tenue}>{bloque.descripcion}</span>}
      <ListaEjercicios partes={partes} {...(limite ? { limite } : {})} />
    </>
  );
}
