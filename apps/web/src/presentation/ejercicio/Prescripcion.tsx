import { convertirTexto, type EjercicioPlan, type Unidad } from '@irongrind/core';
import { reloj } from '../formato';
import styles from './Ejercicio.module.css';
import { SUFIJO } from './textos';

/** "3 × 10", o "3 × 8/10/12" cuando las series no son iguales. */
function resumenSeries(ejercicio: EjercicioPlan): string {
  const efectivas = ejercicio.series.filter((s) => !s.aproximacion).map((s) => s.cantidad);
  const iguales = efectivas.every((c) => c === efectivas[0]);
  const cantidades = iguales ? String(efectivas[0]) : efectivas.join('/');
  return `${String(efectivas.length)} × ${cantidades}${SUFIJO[ejercicio.medida]}`;
}

export function Prescripcion({ ejercicio, unidad }: { ejercicio: EjercicioPlan; unidad: Unidad }) {
  const { cargaTexto, rirObjetivo, tempo } = ejercicio;
  return (
    <div className={styles.etiquetas}>
      <span>
        <b>{resumenSeries(ejercicio)}</b>
        {ejercicio.porLado && ' por lado'}
      </span>
      {cargaTexto && <span>{convertirTexto(cargaTexto, ejercicio.unidad, unidad)}</span>}
      {rirObjetivo && <span>RIR {rirObjetivo}</span>}
      {tempo && <span>Tempo {tempo}</span>}
      <span>
        Descanso <b>{reloj(ejercicio.descansoSeg)}</b>
      </span>
    </div>
  );
}
