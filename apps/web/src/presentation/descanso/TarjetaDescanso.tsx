import { reloj } from '../formato';
import { clases } from '../ui/clases';
import styles from './TarjetaDescanso.module.css';
import type { useDescanso } from './useDescanso';

/** Tarjeta flotante del descanso. Sin texto, salvo al cambiar de ejercicio. */
export function TarjetaDescanso({ descanso }: { descanso: ReturnType<typeof useDescanso> }) {
  const { activo, restante, agregar, parar } = descanso;
  if (!activo) return null;
  const pasado = restante <= 0;
  const falta = Math.min(100, (restante / activo.segundos) * 100);
  return (
    <div className={clases(styles.tarjeta, pasado && styles.pasado)}>
      {activo.cambiaEjercicio && <p className={styles.sigue}>Sigue: {activo.siguiente}</p>}
      <div className={styles.controles}>
        <button className={styles.cerrar} aria-label="Saltar descanso" onClick={parar}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
        <div className={styles.tiempo} role="timer" aria-label="Descanso">
          {pasado ? `+${reloj(Math.floor(-restante))}` : reloj(Math.ceil(restante))}
        </div>
        <button
          className={styles.mas}
          aria-label="Agregar 15 segundos"
          onClick={() => {
            agregar(15);
          }}
        >
          +15
        </button>
      </div>
      <div className={styles.linea} aria-hidden="true">
        <i style={{ width: `${String(pasado ? 100 : falta)}%` }} />
      </div>
    </div>
  );
}
