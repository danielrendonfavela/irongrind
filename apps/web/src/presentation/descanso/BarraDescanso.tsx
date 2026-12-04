import { reloj } from '../formato';
import { clases } from '../ui/clases';
import styles from './BarraDescanso.module.css';
import type { useDescanso } from './useDescanso';

export function BarraDescanso({ descanso }: { descanso: ReturnType<typeof useDescanso> }) {
  const { activo, restante, ajustar, parar } = descanso;
  if (!activo) return null;
  const cumplido = restante <= 0;
  return (
    <div className={clases(styles.barra, cumplido && styles.cumplido)} role="timer">
      <div className={styles.dentro}>
        <div className={styles.tiempo}>
          {cumplido ? `+${reloj(-restante)}` : reloj(Math.ceil(restante))}
        </div>
        <div className={styles.texto}>
          <b>Sigue: {activo.siguiente}</b>
          Descanso de {reloj(activo.segundos)}
        </div>
        <button
          aria-label="Quitar 15 segundos"
          onClick={() => {
            ajustar(-15);
          }}
        >
          −15
        </button>
        <button
          aria-label="Agregar 15 segundos"
          onClick={() => {
            ajustar(15);
          }}
        >
          +15
        </button>
        <button onClick={parar}>Listo</button>
      </div>
    </div>
  );
}
