import type { Estadisticas, RegistroSesion, Sesion } from '@irongrind/core';
import { clases } from '../ui/clases';
import ui from '../ui/controles.module.css';
import { Reloj } from './Reloj';
import styles from './Sesion.module.css';

interface Props {
  sesion: Sesion;
  estadisticas: Estadisticas;
  registro: RegistroSesion;
  pantallaEncendida: boolean;
  alEmpezar: () => void;
  alAlternarPantalla: () => void;
}

export function Encabezado({ sesion, estadisticas, registro, ...acciones }: Props) {
  const { plan } = sesion;
  const { hechas, totales } = estadisticas;
  const avance = totales ? Math.round((hechas / totales) * 100) : 0;
  const resumen = [
    `${String(plan.ejercicios.length)} ejercicios`,
    `${String(totales)} series`,
    plan.duracionEstimadaMin && `~${String(plan.duracionEstimadaMin)} min`,
  ];
  return (
    <header className={styles.encabezado}>
      <h1 className={styles.titulo}>{plan.titulo}</h1>
      <p className={styles.resumenPlan}>{resumen.filter(Boolean).join(' · ')}</p>
      {plan.objetivo && (
        <details className={styles.objetivo}>
          <summary>Objetivo</summary>
          <p className={ui.tenue}>{plan.objetivo}</p>
        </details>
      )}
      {registro.inicio && (
        <div className={styles.progreso} aria-hidden="true">
          <i style={{ width: `${String(avance)}%` }} />
        </div>
      )}
      <div className={styles.controles}>
        {registro.inicio ? (
          <Reloj inicio={registro.inicio} fin={registro.fin} />
        ) : (
          <button
            className={clases(ui.boton, ui.primario, styles.empezar)}
            onClick={acciones.alEmpezar}
          >
            Empezar sesión
          </button>
        )}
        <BotonPantalla
          encendida={acciones.pantallaEncendida}
          alTocar={acciones.alAlternarPantalla}
        />
      </div>
    </header>
  );
}

function BotonPantalla({ encendida, alTocar }: { encendida: boolean; alTocar: () => void }) {
  return (
    <button
      className={clases(ui.boton, ui.chico, styles.pantalla)}
      aria-pressed={encendida}
      onClick={alTocar}
    >
      <svg className={ui.icono} viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19" />
      </svg>
      Pantalla: {encendida ? 'sí' : 'no'}
    </button>
  );
}
