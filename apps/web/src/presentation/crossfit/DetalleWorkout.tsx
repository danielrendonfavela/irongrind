import type { SesionCrossfit } from '@irongrind/core';
import { useState } from 'react';
import { bajar } from '../calendario/bajar';
import { Hoja } from '../calendario/Hoja';
import { fechaLarga } from '../formato';
import { Regreso } from '../sesion/Regreso';
import { useRegresarConElDedo } from '../sesion/useRegresarConElDedo';
import ui from '../ui/controles.module.css';
import { BloqueWorkout } from './BloqueWorkout';
import styles from './Crossfit.module.css';
import { conQuien, tituloWorkout } from './textos';

interface Props {
  visible: boolean;
  workout: SesionCrossfit;
  alVolver: () => void;
  alCorregir: () => void;
  alBorrar: () => void;
}

export function DetalleWorkout({ visible, workout, alVolver, alCorregir, alBorrar }: Props) {
  useRegresarConElDedo(visible, alVolver);
  const datos = [
    fechaLarga(workout.fecha),
    workout.duracionMin ? `${String(workout.duracionMin)} min` : '',
    conQuien(workout.personas),
  ].filter(Boolean);
  return (
    <>
      <Regreso alVolver={alVolver} />
      <h1 className={styles.tituloGrande}>{tituloWorkout(workout)}</h1>
      <p className={ui.tenue}>{datos.join(' · ')}</p>
      {workout.notas && <p className={styles.nota}>{workout.notas}</p>}
      {workout.bloques.map((bloque, i) => (
        <BloqueWorkout
          key={i}
          bloque={bloque}
          // Con un solo bloque la letra no distingue nada.
          letra={workout.bloques.length > 1 ? String.fromCharCode(65 + i) : undefined}
        />
      ))}
      <button className={ui.boton} onClick={alCorregir}>
        Corregir
      </button>
      <Borrar alBorrar={alBorrar} />
    </>
  );
}

function Borrar({ alBorrar }: { alBorrar: () => void }) {
  const [preguntando, setPreguntando] = useState(false);
  const cerrar = () => {
    setPreguntando(false);
  };
  return (
    <>
      <button
        className={ui.boton}
        onClick={() => {
          setPreguntando(true);
        }}
      >
        Borrar workout
      </button>
      {preguntando && (
        <Hoja etiqueta="Borrar workout" alCerrar={cerrar}>
          <h2 className={ui.titulo2}>¿Borrar este workout?</h2>
          <p className={ui.tenue}>No se puede deshacer.</p>
          <button
            className={ui.boton}
            onClick={(e) => {
              bajar(e.currentTarget, alBorrar);
            }}
          >
            Sí, borrar
          </button>
          <button
            className={ui.boton}
            onClick={(e) => {
              bajar(e.currentTarget, cerrar);
            }}
          >
            Cancelar
          </button>
        </Hoja>
      )}
    </>
  );
}
