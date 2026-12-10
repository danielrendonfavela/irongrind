import {
  conAproximacion,
  conOtraSerie,
  etiquetasSeries,
  medidaDe,
  pesoParaMostrar,
  sePuedeQuitar,
  sinSerie,
  type EjercicioBorrador,
  type SerieBorrador,
} from '@irongrind/core';
import { CampoNumero } from '../ejercicio/CampoNumero';
import { SelectorRir } from '../ejercicio/SelectorRir';
import { ENCABEZADO } from '../ejercicio/textos';
import { clases } from '../ui/clases';
import ui from '../ui/controles.module.css';
import styles from './Rutina.module.css';

interface Props {
  ejercicio: EjercicioBorrador;
  alCambiar: (ejercicio: EjercicioBorrador) => void;
}

/** Las series que se piensan hacer. Sin palomitas: eso es al seguir la sesión. */
export function SeriesRutina({ ejercicio, alCambiar }: Props) {
  const etiquetas = etiquetasSeries(ejercicio.series);
  return (
    <>
      <div className={clases(styles.renglon, styles.titulos)} aria-hidden="true">
        <span>#</span>
        <span>{ejercicio.unidad}</span>
        <span>{ENCABEZADO[medidaDe(ejercicio.nombre)]}</span>
        <span>RIR</span>
      </div>
      {ejercicio.series.map((serie, i) => (
        <Renglon
          // Las series no tienen identidad propia: su posición es su identidad.
          key={i}
          etiqueta={etiquetas[i] ?? ''}
          serie={serie}
          unidad={ejercicio.unidad}
          alCambiar={(nueva) => {
            alCambiar({
              ...ejercicio,
              series: ejercicio.series.map((s, j) => (j === i ? nueva : s)),
            });
          }}
          alQuitar={
            sePuedeQuitar(ejercicio, i)
              ? () => {
                  alCambiar(sinSerie(ejercicio, i));
                }
              : undefined
          }
        />
      ))}
      <Agregar ejercicio={ejercicio} alCambiar={alCambiar} />
    </>
  );
}

function Agregar({ ejercicio, alCambiar }: Props) {
  return (
    <>
      <div className={styles.acciones}>
        <button
          type="button"
          className={ui.boton}
          onClick={() => {
            alCambiar(conAproximacion(ejercicio));
          }}
        >
          + Aproximación
        </button>
        <button
          type="button"
          className={ui.boton}
          onClick={() => {
            alCambiar(conOtraSerie(ejercicio));
          }}
        >
          + Serie
        </button>
      </div>
      <p className={ui.tenue}>Aproximación (Ap): calentamiento con poco peso. No cuenta.</p>
    </>
  );
}

function Renglon(props: {
  etiqueta: string;
  serie: SerieBorrador;
  unidad: EjercicioBorrador['unidad'];
  alCambiar: (serie: SerieBorrador) => void;
  alQuitar: (() => void) | undefined;
}) {
  const { etiqueta, serie, unidad, alCambiar } = props;
  return (
    <div className={clases(styles.renglon, serie.aproximacion && styles.aproximacion)}>
      <span className={styles.numero}>{etiqueta}</span>
      <CampoNumero
        etiqueta={`Peso serie ${etiqueta}`}
        valor={serie.peso === null ? null : pesoParaMostrar(serie.peso, serie.unidad, unidad)}
        alCambiar={(peso) => {
          alCambiar({ ...serie, peso, unidad });
        }}
      />
      <CampoNumero
        etiqueta={`Cantidad serie ${etiqueta}`}
        entero
        valor={serie.cantidad}
        alCambiar={(cantidad) => {
          alCambiar({ ...serie, cantidad });
        }}
      />
      <SelectorRir
        etiqueta={etiqueta}
        rir={serie.rir}
        alElegir={(rir) => {
          alCambiar({ ...serie, rir });
        }}
      />
      <button
        type="button"
        className={styles.quitar}
        aria-label={`Quitar serie ${etiqueta}`}
        disabled={!props.alQuitar}
        onClick={props.alQuitar}
      >
        ✕
      </button>
    </div>
  );
}
