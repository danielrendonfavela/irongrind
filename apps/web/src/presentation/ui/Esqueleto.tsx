import { clases } from './clases';
import styles from './Esqueleto.module.css';

interface Props {
  forma?: 'linea' | 'bloque' | 'circulo';
  ancho?: string;
  alto?: string;
}

/**
 * Pieza gris mientras llegan los datos. Una línea ocupa lo mismo que un renglón del texto donde se
 * ponga, así que dentro de las clases de la pantalla real nada se mueve al cargar.
 */
export function Esqueleto({ forma = 'linea', ancho, alto }: Props) {
  return (
    <span
      className={clases(styles.pieza, styles[forma])}
      style={{ width: ancho, height: alto }}
      aria-hidden="true"
    />
  );
}
