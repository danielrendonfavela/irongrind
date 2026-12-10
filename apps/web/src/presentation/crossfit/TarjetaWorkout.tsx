import { fueEscalado, type SesionCrossfit } from '@irongrind/core';
import { Icono } from '../calendario/Icono';
import { fechaLarga } from '../formato';
import { clases } from '../ui/clases';
import ui from '../ui/controles.module.css';
import styles from './Crossfit.module.css';
import { ajustes, nombresDeEjercicios, tituloWorkout } from './textos';

/** El workout de un vistazo, debajo del calendario. */
export function TarjetaWorkout(props: { workout: SesionCrossfit; alAbrir: () => void }) {
  const { workout } = props;
  const duracion = workout.duracionMin ? ` · ${String(workout.duracionMin)} min` : '';
  return (
    <article className={ui.tarjeta}>
      <span className={styles.etiqueta}>
        <Icono nombre="kettlebell" />
        CrossFit
      </span>
      <h2 className={styles.titulo}>{tituloWorkout(workout)}</h2>
      <p className={ui.tenue}>
        {fechaLarga(workout.fecha)}
        {duracion}
      </p>
      <ul className={styles.resumen}>
        {workout.bloques.map((bloque, i) => (
          <li key={i}>
            <b>{ajustes(bloque).join(' · ')}</b>
            <span className={ui.tenue}>{nombresDeEjercicios(bloque)}</span>
            {fueEscalado(bloque) && (
              <span className={clases(styles.etiqueta, styles.escalado)}>Escalado</span>
            )}
          </li>
        ))}
      </ul>
      <button className={clases(ui.boton, styles.ver)} onClick={props.alAbrir}>
        Ver sesión
        <Icono nombre="derecha" />
      </button>
    </article>
  );
}
