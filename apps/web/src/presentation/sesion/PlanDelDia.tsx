import {
  avanceEjercicio,
  ejercicioActual,
  nombreEnUso,
  obtenerRegistroEjercicio,
  type EjercicioPlan,
  type Sesion,
} from '@irongrind/core';
import type { ReactNode } from 'react';
import { clases } from '../ui/clases';
import ui from '../ui/controles.module.css';
import { Anillo } from './Anillo';
import styles from './PlanDelDia.module.css';
import type { Vista } from './useVista';

interface Props {
  sesion: Sesion;
  ultimoAbierto: string | null;
  alAbrir: (vista: Vista) => void;
}

/** La sesión de un vistazo: cada renglón abre su pantalla. */
export function PlanDelDia({ sesion, ultimoAbierto, alAbrir }: Props) {
  const { plan, registro } = sesion;
  const actual = ejercicioActual(sesion, ultimoAbierto);
  const pasos = plan.calentamiento.length;
  const calentados = registro.calentamiento.filter(Boolean).length;
  return (
    <ul className={styles.lista}>
      {pasos > 0 && (
        <Renglon
          nombre="Calentamiento"
          cuenta={<Anillo hechas={calentados} totales={pasos} />}
          hecho={calentados === pasos}
          alTocar={() => {
            alAbrir({ en: 'calentamiento' });
          }}
        />
      )}
      {plan.ejercicios.map((ejercicio) => (
        <RenglonEjercicio
          key={ejercicio.id}
          sesion={sesion}
          ejercicio={ejercicio}
          actual={ejercicio.id === actual}
          alAbrir={alAbrir}
        />
      ))}
      <Renglon
        nombre="Cierre y notas"
        hecho={Boolean(registro.fin)}
        alTocar={() => {
          alAbrir({ en: 'cierre' });
        }}
      />
    </ul>
  );
}

function RenglonEjercicio(props: {
  sesion: Sesion;
  ejercicio: EjercicioPlan;
  actual: boolean;
  alAbrir: (vista: Vista) => void;
}) {
  const { ejercicio } = props;
  const registro = obtenerRegistroEjercicio(props.sesion.registro, ejercicio.id);
  const { hechas, totales, completo } = avanceEjercicio(registro);
  return (
    <Renglon
      marca={ejercicio.bloque}
      nombre={nombreEnUso(ejercicio, registro)}
      cuenta={registro.omitido ? 'omitido' : <Anillo hechas={hechas} totales={totales} />}
      hecho={completo && !registro.omitido}
      actual={props.actual}
      alTocar={() => {
        props.alAbrir({ en: 'ejercicio', id: ejercicio.id });
      }}
    />
  );
}

function Renglon(props: {
  marca?: string;
  nombre: string;
  cuenta?: ReactNode;
  hecho: boolean;
  actual?: boolean;
  alTocar: () => void;
}) {
  return (
    <li>
      <button
        className={clases(styles.renglon, props.hecho && styles.hecho)}
        aria-current={props.actual ? 'step' : undefined}
        onClick={props.alTocar}
      >
        <span className={styles.marca}>
          {props.hecho ? <Icono trazo="M5 12.5l4.5 4.5L19 7.5" etiqueta="hecho" /> : props.marca}
        </span>
        <span className={styles.nombre}>{props.nombre}</span>
        <span className={styles.cuenta}>{props.cuenta}</span>
        <Icono trazo="M9 6l6 6-6 6" />
      </button>
    </li>
  );
}

function Icono({ trazo, etiqueta }: { trazo: string; etiqueta?: string }) {
  return (
    <>
      <svg className={ui.icono} viewBox="0 0 24 24" aria-hidden="true">
        <path d={trazo} />
      </svg>
      {etiqueta && <span className={ui.soloLector}>{etiqueta}</span>}
    </>
  );
}
