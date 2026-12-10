import type { DelDia } from './dias';
import { Icono } from './Icono';
import styles from './Marcas.module.css';

/** Qué se hace ese día. Se distinguen por la forma, no por el color. */
export function Marcas({ gym, crossfit, cumplidoHoy }: DelDia & { cumplidoHoy: boolean }) {
  return (
    <span className={styles.marcas}>
      {crossfit.length > 0 && <Icono nombre="kettlebell" />}
      {gym.length > 0 && <Icono nombre="mancuerna" />}
      {/* Hoy va en lima y no en verde: la palomita dice que ya se cumplió. */}
      {cumplidoHoy && <Icono nombre="palomita" />}
    </span>
  );
}

export function Leyenda() {
  return (
    <p className={styles.leyenda}>
      <span>
        <Icono nombre="kettlebell" />
        CrossFit
      </span>
      <span>
        <Icono nombre="mancuerna" />
        Gym
      </span>
    </p>
  );
}
