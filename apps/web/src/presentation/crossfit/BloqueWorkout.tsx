import { fueEscalado, type Bloque, type Resultado } from '@irongrind/core';
import { clases } from '../ui/clases';
import ui from '../ui/controles.module.css';
import styles from './Crossfit.module.css';
import { ListaEjercicios } from './ListaEjercicios';
import { comoSeJuega, pizarra, type Parte } from './pizarra';
import { datosDeResultado, notasDeResultado, restDespues } from './textos';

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
        <p className={styles.como}>{comoSeJuega(bloque)}</p>
        {bloque.descripcion && <p className={styles.nota}>{bloque.descripcion}</p>}
        <div className={ui.tarjeta}>
          <ListaEjercicios partes={conReps(bloque)} />
        </div>
        <ResultadoBloque resultado={bloque.resultado} capSeg={bloque.timeCapSeg} />
      </section>
      {despues && <p className={styles.descanso}>{despues}</p>}
    </>
  );
}

/** Cuando cada ronda cambia, su título dice cuántas reps salieron en ella. */
function conReps(bloque: Bloque): Parte[] {
  return pizarra(bloque).map((parte) => {
    const reps = parte.ronda ? bloque.resultado?.repsPorRonda?.[parte.ronda - 1] : undefined;
    if (reps === undefined) return parte;
    return { ...parte, titulo: `${parte.titulo ?? ''} · ${String(reps)} reps` };
  });
}

export function ResultadoBloque(props: {
  resultado: Resultado | undefined;
  capSeg: number | undefined;
}) {
  const { resultado, capSeg } = props;
  const datos = resultado ? datosDeResultado(resultado, capSeg) : [];
  const notas = resultado ? notasDeResultado(resultado, capSeg) : [];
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
