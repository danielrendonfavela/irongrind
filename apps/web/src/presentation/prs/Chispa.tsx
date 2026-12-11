import { trazo } from './escala';
import styles from './Lifts.module.css';

const ANCHO = 48;
const ALTO = 24;
/** Con una sola medición no hay nada que unir. */
const MINIMO = 2;

/** La forma del progreso, sin ejes ni números: el detalle está al tocar. */
export function Chispa({ valores, grande }: { valores: number[]; grande?: boolean }) {
  if (valores.length < MINIMO) return null;
  const min = Math.min(...valores);
  const rango = Math.max(...valores) - min || 1;
  const puntos = valores.map((v, i): [number, number] => [
    2 + (i * (ANCHO - 4)) / (valores.length - 1),
    ALTO - 3 - ((v - min) / rango) * (ALTO - 6),
  ]);
  return (
    <svg
      className={grande ? styles.curva : styles.chispa}
      viewBox={`0 0 ${String(ANCHO)} ${String(ALTO)}`}
      // La grande se estira a lo ancho de la tarjeta.
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d={trazo(puntos)} />
    </svg>
  );
}
