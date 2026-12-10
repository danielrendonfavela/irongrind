import type { SesionCrossfit } from '@irongrind/core';
import { useState, type ReactNode } from 'react';
import { fechaLarga } from '../formato';
import ui from '../ui/controles.module.css';
import { DetalleWorkout } from './DetalleWorkout';
import { TarjetaWorkout } from './TarjetaWorkout';

interface Props {
  /** Falso cuando se está en otra pestaña. */
  visible: boolean;
  dia: string;
  workouts: SesionCrossfit[];
  selector: ReactNode;
  alBorrar: (id: string) => void;
}

/** Un día que no abre una rutina de gym: sus workouts de CrossFit, o nada. */
export function DiaAparte({ visible, dia, workouts, selector, alBorrar }: Props) {
  const [abiertoId, setAbiertoId] = useState<string | null>(null);
  const abrir = (id: string | null) => {
    setAbiertoId(id);
    window.scrollTo(0, 0);
  };
  const abierto = workouts.find((w) => w.id === abiertoId);

  if (abierto) {
    return (
      <DetalleWorkout
        visible={visible}
        workout={abierto}
        alVolver={() => {
          abrir(null);
        }}
        alBorrar={() => {
          abrir(null);
          alBorrar(abierto.id);
        }}
      />
    );
  }
  return (
    <>
      {selector}
      {workouts.length === 0 && (
        <>
          <h1 className={ui.titulo2}>{fechaLarga(dia)}</h1>
          <p className={ui.tenue}>No hay nada este día.</p>
        </>
      )}
      {workouts.map((workout) => (
        <TarjetaWorkout
          key={workout.id}
          workout={workout}
          alAbrir={() => {
            abrir(workout.id);
          }}
        />
      ))}
    </>
  );
}
