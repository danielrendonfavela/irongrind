import type { Sesion, SesionNueva } from '@irongrind/core';
import { fechaLarga } from '../formato';
import ui from '../ui/controles.module.css';
import { yaExiste } from './yaExiste';
import styles from './Importar.module.css';

export function VistaPrevia(props: { nuevas: SesionNueva[]; existentes: Sesion[] }) {
  return (
    <ul className={styles.previa}>
      {props.nuevas.map(({ plan, registro }, i) => (
        <li key={i}>
          <b>
            {fechaLarga(plan.fecha)} · {plan.titulo}
          </b>
          <span className={ui.tenue}>
            {plan.ejercicios.length} ejercicios{registro.fin ? ', ya completada' : ''}
          </span>
          {yaExiste(plan, props.existentes) && (
            <span className={ui.aviso}>Ya tienes una con esta fecha y título.</span>
          )}
        </li>
      ))}
    </ul>
  );
}
