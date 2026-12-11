import { trazo } from './escala';
import styles from './Lifts.module.css';

const ANCHO = 48;
const ALTO = 24;
/** Con menos, una línea no dice si vas subiendo. */
const MINIMO = 3;

/** La forma del progreso, sin ejes ni números: el detalle está al tocar. */
export function Chispa({ valores }: { valores: number[] }) {
  if (valores.length < MINIMO) return null;
  const min = Math.min(...valores);
  const rango = Math.max(...valores) - min || 1;
  const puntos = valores.map((v, i): [number, number] => [
    2 + (i * (ANCHO - 4)) / (valores.length - 1),
    ALTO - 3 - ((v - min) / rango) * (ALTO - 6),
  ]);
  return (
    <svg className={styles.chispa} width={ANCHO} height={ALTO} aria-hidden="true">
      <path d={trazo(puntos)} />
    </svg>
  );
}
