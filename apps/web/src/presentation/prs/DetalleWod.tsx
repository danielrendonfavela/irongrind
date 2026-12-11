import { fueEscalado, type Bloque, type Intento, type Wod } from '@irongrind/core';
import { ResultadoBloque } from '../crossfit/BloqueWorkout';
import crossfit from '../crossfit/Crossfit.module.css';
import { EjercicioWorkout } from '../crossfit/EjercicioWorkout';
import { conQuien } from '../crossfit/textos';
import { fechaLarga } from '../formato';
import { Regreso } from '../sesion/Regreso';
import { useRegresarConElDedo } from '../sesion/useRegresarConElDedo';
import { clases } from '../ui/clases';
import ui from '../ui/controles.module.css';
import { ContenidoWod } from './ContenidoWod';
import styles from './Prs.module.css';
import { lineas, tituloWod } from './wodTextos';

export function DetalleWod(props: { visible: boolean; wod: Wod; alVolver: () => void }) {
  const { wod } = props;
  useRegresarConElDedo(props.visible, props.alVolver);
  return (
    <>
      <Regreso texto="PRs" alVolver={props.alVolver} />
      <h1 className={styles.titulo}>{tituloWod(wod)}</h1>
      <div className={ui.tarjeta}>
        <ContenidoWod bloque={wod.intentos[0].bloque} />
      </div>
      <h2 className={ui.eyebrow}>Tus intentos</h2>
      {wod.intentos.map((intento) => (
        <UnIntento
          key={`${intento.sesion.id}-${String(intento.posicion)}`}
          intento={intento}
          arriba={wod.intentos[0].bloque}
        />
      ))}
    </>
  );
}

function UnIntento({ intento, arriba }: { intento: Intento; arriba: Bloque }) {
  const { sesion, bloque } = intento;
  const escalado = fueEscalado(bloque);
  // El peso no distingue un WOD de otro, así que puede haber cambiado entre intentos.
  const cambio = lineas(bloque).join() !== lineas(arriba).join();
  return (
    <article className={ui.tarjeta}>
      <div className={crossfit.cabeza}>
        <b>{fechaLarga(sesion.fecha)}</b>
        <span className={clases(crossfit.etiqueta, escalado && crossfit.escalado)}>
          {escalado ? 'Escalado' : 'RX'}
        </span>
      </div>
      {sesion.personas > 1 && <p className={ui.tenue}>{conQuien(sesion.personas)}</p>}
      {cambio && (
        <p className={crossfit.nota}>{['Esa vez pedía:', ...lineas(bloque)].join('\n')}</p>
      )}
      <ResultadoBloque resultado={bloque.resultado} capSeg={bloque.timeCapSeg} />
      {escalado && <LoEscalado intento={intento} />}
      {sesion.notas && <p className={crossfit.nota}>{sesion.notas}</p>}
    </article>
  );
}

/** Solo los ejercicios que se cambiaron: lo que pedía y lo que se hizo. */
function LoEscalado({ intento: { bloque } }: { intento: Intento }) {
  const todos = [
    ...bloque.buyIn.map((ejercicio) => ({ ejercicio, esquema: undefined })),
    ...bloque.ejercicios.map((ejercicio) => ({ ejercicio, esquema: bloque.esquema })),
    ...bloque.buyOut.map((ejercicio) => ({ ejercicio, esquema: undefined })),
  ];
  return (
    <ul className={crossfit.ejercicios}>
      {todos
        .filter(({ ejercicio }) => ejercicio.escalado)
        .map(({ ejercicio, esquema }, i) => (
          <EjercicioWorkout key={i} ejercicio={ejercicio} esquema={esquema} />
        ))}
    </ul>
  );
}
