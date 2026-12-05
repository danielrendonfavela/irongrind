import { clases } from '../ui/clases';
import styles from './Anillo.module.css';

const RADIO = 20;
const VUELTA = 2 * Math.PI * RADIO;
/** Separación entre pedazos, en las mismas unidades que la vuelta. */
const HUECO = 6;

/** La fracción dentro de un círculo partido en tantos pedazos como haya que hacer. */
export function Anillo({ hechas, totales }: { hechas: number; totales: number }) {
  const pedazo = VUELTA / totales;
  const hueco = totales > 1 ? HUECO : 0;
  return (
    <span className={clases(styles.anillo, hechas > 0 && styles.empezado)}>
      <svg viewBox="0 0 48 48" aria-hidden="true">
        {Array.from({ length: totales }, (_, i) => (
          <circle
            key={i}
            className={i < hechas ? styles.hecho : undefined}
            cx="24"
            cy="24"
            r={RADIO}
            strokeDasharray={`${String(pedazo - hueco)} ${String(VUELTA - pedazo + hueco)}`}
            strokeDashoffset={-(i * pedazo + hueco / 2)}
          />
        ))}
      </svg>
      {hechas}/{totales}
    </span>
  );
}
