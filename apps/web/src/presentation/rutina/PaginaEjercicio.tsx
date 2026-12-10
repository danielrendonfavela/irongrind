import {
  nombreDeCatalogo,
  pesoParaMostrar,
  ultimaVez,
  type EjercicioBorrador,
  type Sesion,
  type Unidad,
} from '@irongrind/core';
import { NombreEjercicio } from '../crossfit/anotar/NombreEjercicio';
import { fechaCorta } from '../formato';
import estilosSesion from '../sesion/Sesion.module.css';
import ui from '../ui/controles.module.css';
import { Descanso } from './Descanso';
import styles from './Rutina.module.css';
import { SeriesRutina } from './SeriesRutina';

interface Props {
  letra: string;
  ejercicio: EjercicioBorrador;
  sesiones: Sesion[];
  alCambiar: (ejercicio: EjercicioBorrador) => void;
  /** Ausente cuando es el único. */
  alQuitar: (() => void) | undefined;
}

export function PaginaEjercicio(props: Props) {
  const { ejercicio, alCambiar } = props;
  return (
    <section className={styles.pagina} aria-label={`Ejercicio ${props.letra}`}>
      <div className={styles.cabeza}>
        <span className={styles.marca}>{props.letra}</span>
        <NombreEjercicio
          valor={ejercicio.nombre}
          alCambiar={(nombre) => {
            alCambiar({ ...ejercicio, nombre });
          }}
        />
        {props.alQuitar && (
          <button
            type="button"
            className={styles.quitar}
            aria-label={`Quitar ejercicio ${props.letra}`}
            onClick={props.alQuitar}
          >
            ✕
          </button>
        )}
      </div>
      <UltimaVez sesiones={props.sesiones} ejercicio={ejercicio} />
      <div className={styles.linea}>
        <Descanso
          segundos={ejercicio.descansoSeg}
          alCambiar={(descansoSeg) => {
            alCambiar({ ...ejercicio, descansoSeg });
          }}
        />
        <Unidades
          unidad={ejercicio.unidad}
          alElegir={(unidad) => {
            alCambiar({ ...ejercicio, unidad });
          }}
        />
      </div>
      <SeriesRutina ejercicio={ejercicio} alCambiar={alCambiar} />
    </section>
  );
}

function UltimaVez({ sesiones, ejercicio }: Pick<Props, 'sesiones' | 'ejercicio'>) {
  const ultima = ultimaVez(sesiones, nombreDeCatalogo(ejercicio.nombre));
  if (!ultima) return null;
  const peso =
    ultima.peso === null
      ? ''
      : `${String(pesoParaMostrar(ultima.peso, ultima.unidad, ejercicio.unidad))} ${ejercicio.unidad} `;
  const veces = ultima.cantidad === null ? '' : `× ${String(ultima.cantidad)}`;
  return (
    <p className={ui.tenue}>
      Última vez: {peso}
      {veces} · {fechaCorta(ultima.fecha)}
    </p>
  );
}

function Unidades(props: { unidad: Unidad; alElegir: (unidad: Unidad) => void }) {
  return (
    <div className={estilosSesion.unidades} role="group" aria-label="Unidad de peso">
      {(['lb', 'kg'] as const).map((u) => (
        <button
          key={u}
          type="button"
          aria-pressed={u === props.unidad}
          onClick={() => {
            props.alElegir(u);
          }}
        >
          {u}
        </button>
      ))}
    </div>
  );
}
