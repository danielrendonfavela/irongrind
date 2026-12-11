import {
  cambiaPorRonda,
  ejerciciosDeRonda,
  fueEscalado,
  type Bloque,
  type EjercicioCrossfit,
  type Resultado,
} from '@irongrind/core';
import { Fragment } from 'react';
import { clases } from '../ui/clases';
import ui from '../ui/controles.module.css';
import styles from './Crossfit.module.css';
import { EjercicioWorkout } from './EjercicioWorkout';
import {
  ajustes,
  datosDeResultado,
  notasDeResultado,
  restDelBloque,
  restDespues,
  restEntreRondas,
} from './textos';

/** Una parte del workout: su formato, sus ejercicios y cómo salió. */
export function BloqueWorkout({ bloque, letra }: { bloque: Bloque; letra: string | undefined }) {
  const despues = restDespues(bloque);
  return (
    <>
      <section className={styles.bloque}>
        <div className={styles.cabeza}>
          <h2 className={ui.eyebrow}>{letra ? `Bloque ${letra}` : 'Workout'}</h2>
          {fueEscalado(bloque) && (
            <span className={clases(styles.etiqueta, styles.escalado)}>Escalado</span>
          )}
        </div>
        <div className={styles.etiquetas}>
          {ajustes(bloque).map((ajuste) => (
            <span key={ajuste} className={styles.etiqueta}>
              {ajuste}
            </span>
          ))}
        </div>
        {bloque.descripcion && <p className={styles.nota}>{bloque.descripcion}</p>}
        <Lista titulo="Buy-in" ejercicios={bloque.buyIn} />
        <Principales bloque={bloque} />
        <Lista titulo="Buy-out" ejercicios={bloque.buyOut} />
        <ResultadoBloque resultado={bloque.resultado} />
      </section>
      {despues && <p className={styles.descanso}>{despues}</p>}
    </>
  );
}

/** Si las rondas cambian, cada una se escribe completa y con sus reps. */
function Principales({ bloque }: { bloque: Bloque }) {
  const { ejercicios, esquema, resultado } = bloque;
  if (!cambiaPorRonda(bloque)) {
    const rest = restDelBloque(bloque);
    return (
      <>
        <Lista titulo="Ejercicios" ejercicios={ejercicios} esquema={esquema} />
        {rest && <p className={styles.descanso}>{rest}</p>}
      </>
    );
  }
  const rest = restEntreRondas(bloque);
  return Array.from({ length: bloque.rondas ?? 0 }, (_, i) => {
    const reps = resultado?.repsPorRonda?.[i];
    return (
      <Fragment key={i}>
        {rest && i > 0 && <p className={styles.descanso}>{rest}</p>}
        <Lista
          titulo={`Ronda ${String(i + 1)}${reps === undefined ? '' : ` · ${String(reps)} reps`}`}
          ejercicios={ejerciciosDeRonda(bloque, i + 1)}
          esquema={esquema}
        />
      </Fragment>
    );
  });
}

function Lista(props: {
  titulo: string;
  ejercicios: EjercicioCrossfit[];
  esquema?: number[] | undefined;
}) {
  if (props.ejercicios.length === 0) return null;
  return (
    <>
      <h3 className={ui.eyebrow}>{props.titulo}</h3>
      <ul className={styles.ejercicios}>
        {props.ejercicios.map((ejercicio, i) => (
          <EjercicioWorkout key={i} ejercicio={ejercicio} esquema={props.esquema} />
        ))}
      </ul>
    </>
  );
}

export function ResultadoBloque({ resultado }: { resultado: Resultado | undefined }) {
  const datos = resultado ? datosDeResultado(resultado) : [];
  const notas = resultado ? notasDeResultado(resultado) : [];
  if (datos.length === 0 && notas.length === 0) {
    return <p className={ui.tenue}>Sin resultado anotado.</p>;
  }
  return (
    <div className={styles.resultado}>
      <dl>
        {datos.map((dato) => (
          <div key={dato.etiqueta}>
            <dt className={ui.eyebrow}>{dato.etiqueta}</dt>
            <dd>{dato.valor}</dd>
          </div>
        ))}
      </dl>
      {notas.length > 0 && <p className={ui.tenue}>{notas.join(' · ')}</p>}
    </div>
  );
}
