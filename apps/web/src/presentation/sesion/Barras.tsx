import { enPausa, type Estadisticas, type RegistroSesion } from '@irongrind/core';
import { clases } from '../ui/clases';
import ui from '../ui/controles.module.css';
import styles from './Barras.module.css';
import { Reloj } from './Reloj';

interface PropsLista {
  registro: RegistroSesion;
  estadisticas: Estadisticas;
  alEmpezar: () => void;
  alPausar: () => void;
  alReanudar: () => void;
}

/** Lo de toda la sesión, al alcance del pulgar bajo la lista. */
export function BarraLista({ registro, estadisticas, ...acciones }: PropsLista) {
  const { hechas, totales } = estadisticas;
  const avance = totales ? Math.round((hechas / totales) * 100) : 0;
  return (
    <div className={styles.barra}>
      {registro.inicio && (
        <div
          className={clases(styles.progreso, enPausa(registro) && styles.detenido)}
          aria-hidden="true"
        >
          <i style={{ width: `${String(avance)}%` }} />
        </div>
      )}
      <div className={styles.controles}>
        {registro.inicio ? (
          <Tiempo registro={registro} {...acciones} />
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

function Tiempo({
  registro,
  alPausar,
  alReanudar,
}: Omit<PropsLista, 'estadisticas' | 'alEmpezar'>) {
  const pausada = enPausa(registro);
  return (
    <>
      <div>
        {pausada && <span className={styles.estado}>En pausa</span>}
        <Reloj registro={registro} className={clases(styles.reloj, pausada && styles.apagado)} />
      </div>
      {!registro.fin && (
        <button
          className={clases(ui.boton, pausada && ui.primario, styles.conIcono)}
          onClick={pausada ? alReanudar : alPausar}
        >
          <svg className={ui.icono} viewBox="0 0 24 24" aria-hidden="true">
            {pausada ? <path d="M7 5l12 7-12 7z" /> : <path d="M8 5v14M16 5v14" />}
          </svg>
          {pausada ? 'Reanudar' : 'Pausar'}
        </button>
      )}
    </>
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
