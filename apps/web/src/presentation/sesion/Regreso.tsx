import type { ReactNode } from 'react';
import { clases } from '../ui/clases';
import ui from '../ui/controles.module.css';
import styles from './Sesion.module.css';

export function Regreso(props: { alVolver: () => void; texto?: string; children?: ReactNode }) {
  const { alVolver, children, texto = 'Lista' } = props;
  return (
    <div className={styles.regreso}>
      <button className={clases(ui.boton, styles.volver)} onClick={alVolver}>
        <svg className={ui.icono} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M15 6l-6 6 6 6" />
        </svg>
        {texto}
      </button>
      {children}
    </div>
  );
}
