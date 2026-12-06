import type { Estadisticas, RegistroSesion } from '@irongrind/core';
import { clases } from '../ui/clases';
import ui from '../ui/controles.module.css';
import styles from './Barras.module.css';
import { Reloj } from './Reloj';

interface PropsLista {
  registro: RegistroSesion;
  estadisticas: Estadisticas;
  alEmpezar: () => void;
}

/** Lo de toda la sesión, al alcance del pulgar bajo la lista. */
export function BarraLista({ registro, estadisticas, ...acciones }: PropsLista) {
  const { hechas, totales } = estadisticas;
  const avance = totales ? Math.round((hechas / totales) * 100) : 0;
  return (
    <div className={styles.barra}>
      {registro.inicio && (
        <div className={styles.progreso} aria-hidden="true">
          <i style={{ width: `${String(avance)}%` }} />
        </div>
      )}
      <div className={styles.controles}>
        {registro.inicio ? (
          <Reloj inicio={registro.inicio} fin={registro.fin} className={styles.reloj} />
        ) : (
          <button
            className={clases(ui.boton, ui.primario, styles.principal)}
            onClick={acciones.alEmpezar}
          >
            Empezar sesión
          </button>
        )}
      </div>
    </div>
  );
}

export interface Destino {
  texto: string;
  ir: () => void;
}

/** Anterior y siguiente, sin pasar por la lista. */
export function BarraPasos({
  anterior,
  siguiente,
}: {
  anterior?: Destino | undefined;
  siguiente: Destino;
}) {
  return (
    <div className={styles.barra}>
      <div className={styles.controles}>
        {anterior && (
          <button
            className={clases(ui.boton, styles.conIcono)}
            aria-label={`Anterior: ${anterior.texto}`}
            onClick={anterior.ir}
          >
            <svg className={ui.icono} viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 6l-6 6 6 6" />
            </svg>
            {anterior.texto}
          </button>
        )}
        <button
          className={clases(ui.boton, styles.conIcono, styles.principal)}
          onClick={siguiente.ir}
        >
          <span className={styles.recortado}>Sigue: {siguiente.texto}</span>
          <svg className={ui.icono} viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 6l6 6-6 6" />
          </svg>
        </button>
      </div>
    </div>
  );
}
