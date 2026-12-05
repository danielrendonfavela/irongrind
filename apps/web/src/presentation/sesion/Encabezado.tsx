import type { Estadisticas, Sesion } from '@irongrind/core';
import ui from '../ui/controles.module.css';
import styles from './Sesion.module.css';

export function Encabezado({
  sesion,
  estadisticas,
}: {
  sesion: Sesion;
  estadisticas: Estadisticas;
}) {
  const { plan } = sesion;
  const resumen = [
    `${String(plan.ejercicios.length)} ejercicios`,
    `${String(estadisticas.totales)} series`,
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
    </header>
  );
}
