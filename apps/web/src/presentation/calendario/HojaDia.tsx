import { tituloWorkout } from '../crossfit/textos';
import { fechaLarga } from '../formato';
import ui from '../ui/controles.module.css';
import { bajar } from './bajar';
import type { DelDia } from './dias';
import { Hoja } from './Hoja';
import { Icono } from './Icono';
import styles from './SelectorRutina.module.css';

/** Para los días con más de una cosa que abrir. */
export function HojaDia(props: {
  fecha: string;
  delDia: DelDia;
  /** La rutina de gym que se está viendo; nulo si se está viendo otra cosa. */
  actualId: string | null;
  viendoCrossfit: boolean;
  alElegir: (id: string) => void;
  alVerCrossfit: () => void;
  alCerrar: () => void;
}) {
  const { gym, crossfit } = props.delDia;
  return (
    <Hoja etiqueta="Sesiones del día" alCerrar={props.alCerrar}>
      <h2 className={ui.eyebrow}>{fechaLarga(props.fecha)}</h2>
      <ul className={styles.lista}>
        {gym.map((s) => (
          <Opcion
            key={s.id}
            icono="mancuerna"
            nombre={s.plan.titulo}
            actual={s.id === props.actualId}
            hecha={Boolean(s.registro.fin)}
            alElegir={() => {
              props.alElegir(s.id);
            }}
          />
        ))}
        {crossfit.map((w) => (
          <Opcion
            key={w.id}
            icono="kettlebell"
            nombre={tituloWorkout(w)}
            actual={props.viendoCrossfit}
            hecha
            alElegir={props.alVerCrossfit}
          />
        ))}
      </ul>
    </Hoja>
  );
}

function Opcion(props: {
  icono: 'mancuerna' | 'kettlebell';
  nombre: string;
  actual: boolean;
  hecha: boolean;
  alElegir: () => void;
}) {
  return (
    <li>
      <button
        className={styles.opcion}
        aria-current={props.actual}
        onClick={(e) => {
          bajar(e.currentTarget, props.alElegir);
        }}
      >
        <Icono nombre={props.icono} />
        <span className={ui.soloLector}>{props.icono === 'mancuerna' ? 'Gym' : 'CrossFit'}</span>
        <span className={styles.nombre}>{props.nombre}</span>
        {props.hecha && (
          <span className={styles.hecha}>
            <Icono nombre="palomita" />
            <span className={ui.soloLector}>completada</span>
          </span>
        )}
      </button>
    </li>
  );
}
