import { convertirTexto, type EjercicioPlan, type Unidad } from '@irongrind/core';
import { reloj } from '../formato';
import styles from './Ejercicio.module.css';

export function Prescripcion({ ejercicio, unidad }: { ejercicio: EjercicioPlan; unidad: Unidad }) {
  const { cargaTexto, rirObjetivo, tempo } = ejercicio;
  return (
    <div className={styles.etiquetas}>
      {/* Series y repeticiones ya se ven en la tabla; "por lado" no. */}
      {ejercicio.porLado && <span>Por lado</span>}
      {cargaTexto && <span>{convertirTexto(cargaTexto, ejercicio.unidad, unidad)}</span>}
      {rirObjetivo && <span>RIR {rirObjetivo}</span>}
      {tempo && <span>Tempo {tempo}</span>}
      <span>
        Descanso <b>{reloj(ejercicio.descansoSeg)}</b>
      </span>
    </div>
  );
}
