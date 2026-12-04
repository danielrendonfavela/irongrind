import ui from '../ui/controles.module.css';
import styles from './Sesion.module.css';

interface Props {
  titulo: string;
  pasos: string[];
  hechos: boolean[];
  alAlternar: (indice: number) => void;
}

export function ListaPasos({ titulo, pasos, hechos, alAlternar }: Props) {
  if (pasos.length === 0) return null;
  return (
    <section className={ui.tarjeta}>
      <h2 className={ui.eyebrow}>{titulo}</h2>
      <ul className={styles.pasos}>
        {/* Los pasos no se reordenan y pueden repetirse: su posición los identifica. */}
        {pasos.map((paso, i) => (
          <li key={i}>
            <label>
              <input
                type="checkbox"
                checked={hechos[i] ?? false}
                onChange={() => {
                  alAlternar(i);
                }}
              />
              <span>{paso}</span>
            </label>
          </li>
        ))}
      </ul>
    </section>
  );
}
