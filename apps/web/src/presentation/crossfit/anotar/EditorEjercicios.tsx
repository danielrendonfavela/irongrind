import { DESCANSO, esDescanso, type EjercicioCrossfit, type Movimiento } from '@irongrind/core';
import { clases } from '../../ui/clases';
import ui from '../../ui/controles.module.css';
import styles from './Anotar.module.css';
import { con, movimientoVacio } from './borrador';
import { Opciones } from './Campos';
import { EditorMovimiento } from './EditorMovimiento';

interface PropsLista {
  ejercicios: EjercicioCrossfit[];
  conEsquema: boolean;
  /** Rondas entre las que se puede repartir; ausente en buy-in y buy-out. */
  rondas?: number;
  alCambiar: (ejercicios: EjercicioCrossfit[]) => void;
}

const reemplazar = <T,>(lista: T[], i: number, nuevo: T) =>
  lista.map((x, j) => (j === i ? nuevo : x));

export function EditorEjercicios({ ejercicios, conEsquema, rondas = 0, alCambiar }: PropsLista) {
  return (
    <>
      {ejercicios.map((ejercicio, i) => (
        <EditorEjercicio
          key={i}
          ejercicio={ejercicio}
          conEsquema={conEsquema}
          rondas={rondas}
          alCambiar={(nuevo) => {
            alCambiar(reemplazar(ejercicios, i, nuevo));
          }}
          alQuitar={() => {
            alCambiar(ejercicios.filter((_, j) => j !== i));
          }}
        />
      ))}
      <button
        type="button"
        className={clases(ui.boton, styles.agregar)}
        onClick={() => {
          alCambiar([...ejercicios, movimientoVacio()]);
        }}
      >
        + Agregar ejercicio
      </button>
      <button
        type="button"
        className={clases(ui.boton, styles.agregar)}
        onClick={() => {
          alCambiar([...ejercicios, { ...movimientoVacio(), nombre: DESCANSO, medida: 'min' }]);
        }}
      >
        + Rest
      </button>
    </>
  );
}

function EditorEjercicio(props: {
  ejercicio: EjercicioCrossfit;
  conEsquema: boolean;
  rondas: number;
  alCambiar: (ejercicio: EjercicioCrossfit) => void;
  alQuitar: () => void;
}) {
  const { ejercicio, conEsquema, alCambiar } = props;
  const { escalado, ...original } = ejercicio;
  return (
    <div className={styles.ejercicio}>
      <EditorMovimiento
        movimiento={ejercicio}
        conEsquema={conEsquema}
        alCambiar={alCambiar}
        alQuitar={props.alQuitar}
      />
      {escalado && (
        <Escalado
          partes={escalado}
          conEsquema={conEsquema}
          alCambiar={(partes) => {
            alCambiar(con(ejercicio, 'escalado', partes.length ? partes : undefined));
          }}
        />
      )}
      <EnQueRonda ejercicio={ejercicio} rondas={props.rondas} alCambiar={alCambiar} />
      {!esDescanso(ejercicio) && (
        <button
          type="button"
          className={styles.enlace}
          onClick={() => {
            // Parte de una copia: casi siempre solo cambia una cosa.
            alCambiar(con(ejercicio, 'escalado', escalado ? undefined : [original]));
          }}
        >
          {escalado ? 'Quitar escalado' : 'Lo escalé'}
        </button>
      )}
    </div>
  );
}

/** Casi siempre todo va en todas las rondas, así que las opciones solo salen si se piden. */
function EnQueRonda(props: {
  ejercicio: EjercicioCrossfit;
  rondas: number;
  alCambiar: (ejercicio: EjercicioCrossfit) => void;
}) {
  const { ejercicio, rondas, alCambiar } = props;
  if (!rondas) return null;
  if (!ejercicio.ronda) {
    return (
      <button
        type="button"
        className={styles.enlace}
        onClick={() => {
          alCambiar({ ...ejercicio, ronda: 1 });
        }}
      >
        Solo en una ronda
      </button>
    );
  }
  const numeros = Array.from({ length: rondas }, (_, i) => String(i + 1));
  return (
    <Opciones
      etiqueta="En qué ronda va"
      opciones={[['', 'En todas'] as const, ...numeros.map((n) => [n, `Ronda ${n}`] as const)]}
      elegida={String(ejercicio.ronda)}
      alElegir={(n) => {
        alCambiar(con(ejercicio, 'ronda', n ? Number(n) : undefined));
      }}
    />
  );
}

function Escalado(props: {
  partes: Movimiento[];
  conEsquema: boolean;
  alCambiar: (partes: Movimiento[]) => void;
}) {
  const { partes, alCambiar } = props;
  return (
    <div className={styles.escalado}>
      <span className={styles.loQueHiciste}>Lo que hiciste</span>
      {partes.map((parte, i) => (
        <EditorMovimiento
          key={i}
          movimiento={parte}
          conEsquema={props.conEsquema}
          alCambiar={(nueva) => {
            alCambiar(reemplazar(partes, i, nueva));
          }}
          alQuitar={() => {
            alCambiar(partes.filter((_, j) => j !== i));
          }}
        />
      ))}
      <button
        type="button"
        className={styles.enlace}
        onClick={() => {
          alCambiar([...partes, movimientoVacio()]);
        }}
      >
        + Otra parte
      </button>
    </div>
  );
}
