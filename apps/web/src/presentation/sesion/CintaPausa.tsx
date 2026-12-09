import { clases } from '../ui/clases';
import ui from '../ui/controles.module.css';
import styles from './Sesion.module.css';

/** Dentro de un ejercicio no hay botón de pausa, pero sí el aviso y la salida. */
export function CintaPausa({ alReanudar }: { alReanudar: () => void }) {
  return (
    <div className={styles.cintaPausa}>
      <span>Tiempo detenido</span>
      <button className={clases(ui.boton, ui.chico, ui.primario)} onClick={alReanudar}>
        <svg className={ui.icono} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M7 5l12 7-12 7z" />
        </svg>
        Reanudar
      </button>
    </div>
  );
}
