import { Opciones } from '../crossfit/anotar/Campos';
import styles from './Prs.module.css';

export type Cual = 'lifts' | 'wods';

export function Pestanas(props: { elegida: Cual; alElegir: (cual: Cual) => void }) {
  return (
    <div className={styles.pestanas}>
      <Opciones
        etiqueta="Qué récords ver"
        opciones={[
          ['lifts', 'Lifts'],
          ['wods', 'WODs'],
        ]}
        {...props}
      />
    </div>
  );
}
