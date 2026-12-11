import { esDescanso, type EjercicioCrossfit, type Movimiento } from '@irongrind/core';
import ui from '../ui/controles.module.css';
import styles from './Crossfit.module.css';
import { cantidad, pesos } from './textos';

/** Si se escaló, lo que pedía el box va tachado y abajo, resaltado, lo que se hizo. */
export function EjercicioWorkout(props: {
  ejercicio: EjercicioCrossfit;
  esquema: number[] | undefined;
}) {
  const { ejercicio, esquema } = props;
  const { escalado } = ejercicio;
  if (esDescanso(ejercicio)) {
    const cuanto = [ejercicio.nombre, cantidad(ejercicio), ejercicio.nota];
    return <li className={styles.descanso}>{cuanto.filter(Boolean).join(' ')}</li>;
  }
  if (!escalado) {
    return (
      <li className={styles.ejercicio}>
        <Detalle movimiento={ejercicio} esquema={esquema} />
      </li>
    );
  }
  return (
    <li className={styles.ejercicio}>
      <del className={styles.prescrito}>
        <span className={ui.soloLector}>Pedía: </span>
        <Detalle movimiento={ejercicio} esquema={esquema} />
      </del>
      <div className={styles.hecho}>
        <span className={styles.loQueHiciste}>Lo que hiciste</span>
        {escalado.map((parte, i) => (
          <Detalle key={i} movimiento={parte} esquema={esquema} />
        ))}
      </div>
    </li>
  );
}

function Detalle(props: { movimiento: Movimiento; esquema: number[] | undefined }) {
  const { movimiento } = props;
  const peso = pesos(movimiento);
  return (
    <div>
      <div className={styles.linea}>
        <b>{movimiento.nombre}</b>
        <span className={styles.cantidad}>{cantidad(movimiento, props.esquema)}</span>
      </div>
      {peso && <div className={styles.detalle}>{peso}</div>}
      {movimiento.nota && <div className={styles.detalle}>{movimiento.nota}</div>}
    </div>
  );
}
