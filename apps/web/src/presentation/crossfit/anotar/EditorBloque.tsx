import { cambiaPorRonda, type Bloque, type EjercicioCrossfit, type Formato } from '@irongrind/core';
import { clases } from '../../ui/clases';
import ui from '../../ui/controles.module.css';
import { AjustesBloque } from './AjustesBloque';
import styles from './Anotar.module.css';
import { con, conFormato, movimientoVacio, rondasRepartibles } from './borrador';
import { CampoCantidad, Opciones } from './Campos';
import { EditorEjercicios } from './EditorEjercicios';
import { EditorResultado } from './EditorResultado';

const FORMATOS: readonly (readonly [Formato, string])[] = [
  ['for_time', 'For time'],
  ['amrap', 'AMRAP'],
  ['emom', 'EMOM'],
  ['tabata', 'Tabata'],
  ['intervalos', 'Intervalos'],
  ['fuerza', 'Fuerza'],
  ['otro', 'Otro'],
];

interface Props {
  bloque: Bloque;
  letra: string;
  alCambiar: (bloque: Bloque) => void;
  /** Solo entonces tiene sentido un rest al terminar. */
  haySiguiente: boolean;
  /** Ausente cuando es el único: un workout tiene al menos un bloque. */
  alQuitar: (() => void) | undefined;
}

export function EditorBloque({ bloque, letra, haySiguiente, alCambiar, alQuitar }: Props) {
  return (
    <section className={styles.bloque}>
      <div className={styles.cabeza}>
        <h2 className={ui.eyebrow}>Bloque {letra}</h2>
        {alQuitar && (
          <button type="button" className={styles.enlace} onClick={alQuitar}>
            Quitar bloque
          </button>
        )}
      </div>
      <Opciones
        etiqueta="Formato"
        opciones={FORMATOS}
        elegida={bloque.formato}
        alElegir={(formato) => {
          if (formato !== bloque.formato) alCambiar(conFormato(bloque, formato));
        }}
      />
      <AjustesBloque bloque={bloque} alCambiar={alCambiar} />
      <Extra
        nombre="Buy-in"
        cuando="Una vez, al empezar"
        ejercicios={bloque.buyIn}
        alCambiar={(buyIn) => {
          alCambiar({ ...bloque, buyIn });
        }}
      />
      <h3 className={ui.eyebrow}>Ejercicios</h3>
      <EditorEjercicios
        ejercicios={bloque.ejercicios}
        conEsquema={Boolean(bloque.esquema)}
        rondas={rondasRepartibles(bloque)}
        alCambiar={(ejercicios) => {
          alCambiar({ ...bloque, ejercicios });
        }}
      />
      <Extra
        nombre="Buy-out"
        cuando="Una vez, al terminar"
        ejercicios={bloque.buyOut}
        alCambiar={(buyOut) => {
          alCambiar({ ...bloque, buyOut });
        }}
      />
      <Marca bloque={bloque} alCambiar={alCambiar} />
      {haySiguiente && <RestDespues bloque={bloque} alCambiar={alCambiar} />}
    </section>
  );
}

function RestDespues({ bloque, alCambiar }: Pick<Props, 'bloque' | 'alCambiar'>) {
  return (
    <CampoCantidad
      etiqueta="Rest antes del siguiente bloque (min)"
      factor={60}
      valor={bloque.descansoDespuesSeg}
      alCambiar={(segundos) => {
        alCambiar(con(bloque, 'descansoDespuesSeg', segundos));
      }}
    />
  );
}

function Marca({ bloque, alCambiar }: Pick<Props, 'bloque' | 'alCambiar'>) {
  return (
    <>
      <h3 className={ui.eyebrow}>Tu resultado</h3>
      <EditorResultado
        // Al cambiar de formato los campos empiezan de cero.
        key={bloque.formato}
        formato={bloque.formato}
        rondasDistintas={cambiaPorRonda(bloque) ? rondasRepartibles(bloque) : 0}
        resultado={bloque.resultado ?? {}}
        alCambiar={(resultado) => {
          const hay = Object.keys(resultado).length > 0;
          alCambiar(con(bloque, 'resultado', hay ? resultado : undefined));
        }}
      />
    </>
  );
}

/** Lo que se hace una sola vez, antes o después de las rondas. */
function Extra(props: {
  nombre: string;
  cuando: string;
  ejercicios: EjercicioCrossfit[];
  alCambiar: (ejercicios: EjercicioCrossfit[]) => void;
}) {
  if (props.ejercicios.length === 0) {
    return (
      <button
        type="button"
        className={clases(ui.boton, styles.agregar)}
        onClick={() => {
          props.alCambiar([movimientoVacio()]);
        }}
      >
        + {props.nombre}
      </button>
    );
  }
  return (
    <div className={styles.extra}>
      <div className={styles.cabeza}>
        <h3 className={ui.eyebrow}>{props.nombre}</h3>
        <span className={ui.tenue}>{props.cuando}</span>
      </div>
      <EditorEjercicios
        ejercicios={props.ejercicios}
        conEsquema={false}
        alCambiar={props.alCambiar}
      />
    </div>
  );
}
