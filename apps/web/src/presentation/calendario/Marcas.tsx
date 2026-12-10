import type { DelDia } from './dias';
import { Icono } from './Icono';
import styles from './Marcas.module.css';

/** Qué se hace ese día. Se distinguen por la forma, no por el color. */
export function Marcas({ gym, crossfit }: DelDia) {
  return (
    <span className={styles.marcas}>
      {crossfit.length > 0 && <Icono nombre="kettlebell" />}
      {gym.length > 0 && <Icono nombre="mancuerna" />}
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
