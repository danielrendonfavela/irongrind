import { prepararCrossfit, type Sesion, type SesionCrossfit } from '@irongrind/core';
import { useState } from 'react';
import styles from '../../App.module.css';
import { Regreso } from '../../sesion/Regreso';
import { clases } from '../../ui/clases';
import ui from '../../ui/controles.module.css';
import propios from './Anotar.module.css';
import { bloqueVacio, con, limpiar, type Borrador } from './borrador';
import { Descartar } from './Descartar';
import { EditorBloque } from './EditorBloque';
import { DatosGenerales, YaLoHiciste } from './Encabezado';

interface Props {
  inicial: Borrador;
  /** Nulo si es nuevo; si no, el workout que se está corrigiendo. */
  id: string | null;
  sesiones: Sesion[];
  workouts: SesionCrossfit[];
  alGuardar: (workout: Borrador) => void;
  alSalir: () => void;
  /** A dónde dice que regresa, si no es a la lista de workouts. */
  regreso?: string;
}

export function AnotarWorkout(props: Props) {
  const [borrador, setBorrador] = useState(props.inicial);
  const [incompleto, setIncompleto] = useState(false);
  const [saliendo, setSaliendo] = useState(false);

  function guardar() {
    const listo = prepararCrossfit(limpiar(borrador));
    if (listo.ok) props.alGuardar(listo.valor);
    else setIncompleto(true);
  }

  return (
    <div className={styles.sobreMenu}>
      <Regreso
        texto={props.regreso ?? 'Lista'}
        alVolver={() => {
          if (borrador === props.inicial) props.alSalir();
          else setSaliendo(true);
        }}
      />
      <h1 className={ui.titulo2}>{props.id ? 'Corregir workout' : 'Nuevo workout'}</h1>
      <DatosGenerales {...props} borrador={borrador} alCambiar={setBorrador} />
      <YaLoHiciste borrador={borrador} id={props.id} workouts={props.workouts} />
      <Bloques borrador={borrador} alCambiar={setBorrador} />
      <Notas borrador={borrador} alCambiar={setBorrador} />
      {incompleto && (
        <p role="alert" className={ui.aviso}>
          Falta algo: cada bloque necesita al menos un ejercicio con nombre.
        </p>
      )}
      <button type="button" className={clases(ui.boton, ui.primario)} onClick={guardar}>
        Guardar
      </button>
      {saliendo && (
        <Descartar
          alDescartar={props.alSalir}
          alSeguir={() => {
            setSaliendo(false);
          }}
        />
      )}
    </div>
  );
}

function Bloques(props: { borrador: Borrador; alCambiar: (borrador: Borrador) => void }) {
  const { borrador, alCambiar } = props;
  const { bloques } = borrador;
  return (
    <>
      {bloques.map((bloque, i) => (
        <EditorBloque
          key={i}
          letra={String.fromCharCode(65 + i)}
          bloque={bloque}
          haySiguiente={i < bloques.length - 1}
          alCambiar={(nuevo) => {
            alCambiar({ ...borrador, bloques: bloques.map((b, j) => (j === i ? nuevo : b)) });
          }}
          alQuitar={
            bloques.length > 1
              ? () => {
                  alCambiar({ ...borrador, bloques: bloques.filter((_, j) => j !== i) });
                }
              : undefined
          }
        />
      ))}
      <button
        type="button"
        className={clases(ui.boton, propios.agregar)}
        onClick={() => {
          alCambiar({ ...borrador, bloques: [...bloques, bloqueVacio('amrap')] });
        }}
      >
        + Agregar bloque (para un mix)
      </button>
    </>
  );
}

function Notas(props: { borrador: Borrador; alCambiar: (borrador: Borrador) => void }) {
  return (
    <label className={propios.campo}>
      <span className={ui.eyebrow}>Notas</span>
      <textarea
        className={ui.area}
        value={props.borrador.notas ?? ''}
        onChange={(e) => {
          props.alCambiar(con(props.borrador, 'notas', e.target.value));
        }}
      />
    </label>
  );
}
