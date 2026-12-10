import type { Sesion } from '@irongrind/core';
import { fechaLarga } from '../formato';
import ui from '../ui/controles.module.css';
import { bajar } from './bajar';
import { Hoja } from './Hoja';
import { Icono } from './Icono';
import styles from './SelectorRutina.module.css';

/** Para los días con más de una rutina. */
export function HojaDia(props: {
  rutinas: Sesion[];
  actualId: string;
  alElegir: (id: string) => void;
  alCerrar: () => void;
}) {
  const fecha = props.rutinas[0]?.plan.fecha;
  return (
    <Hoja etiqueta="Rutinas del día" alCerrar={props.alCerrar}>
      <h2 className={ui.eyebrow}>{fecha && fechaLarga(fecha)}</h2>
      <ul className={styles.lista}>
        {props.rutinas.map((s) => (
          <li key={s.id}>
            <button
              className={styles.opcion}
              aria-current={s.id === props.actualId}
              onClick={(e) => {
                bajar(e.currentTarget, () => {
                  props.alElegir(s.id);
                });
              }}
            >
              <span className={styles.nombre}>{s.plan.titulo}</span>
              {s.registro.fin && (
                <span className={styles.hecha}>
                  <Icono nombre="palomita" />
                  <span className={ui.soloLector}>completada</span>
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>
    </Hoja>
  );
}
