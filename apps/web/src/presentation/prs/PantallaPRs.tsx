import {
  claveEjercicio,
  lifts,
  maximoDe,
  type Lift,
  type Sesion,
  type SesionCrossfit,
} from '@irongrind/core';
import { useState } from 'react';
import styles from '../App.module.css';
import { Icono } from '../calendario/Icono';
import ui from '../ui/controles.module.css';
import { DetalleLift } from './DetalleLift';
import propios from './Prs.module.css';
import { origen } from './textos';

interface Props {
  /** Falso cuando se está en otra pestaña. */
  visible: boolean;
  sesiones: Sesion[];
  workouts: SesionCrossfit[];
}

export function PantallaPRs({ visible, sesiones, workouts }: Props) {
  const [abierto, setAbierto] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState('');
  const todos = lifts(sesiones, workouts);
  const lift = todos.find((l) => l.clave === abierto);
  const abrir = (clave: string | null) => {
    setAbierto(clave);
    window.scrollTo(0, 0);
  };

  if (lift) {
    return (
      <div className={styles.sobreMenu}>
        <DetalleLift
          key={lift.clave}
          visible={visible}
          lift={lift}
          alVolver={() => {
            abrir(null);
          }}
        />
      </div>
    );
  }
  return (
    <div className={styles.sobreMenu}>
      <h1 className={propios.titulo}>PRs</h1>
      {todos.length === 0 ? (
        <p className={ui.tenue}>
          Aquí van tus récords. Aparecen cuando marques una serie con peso o anotes un workout.
        </p>
      ) : (
        <>
          <input
            type="search"
            className={propios.buscar}
            aria-label="Buscar levantamiento"
            placeholder="Buscar levantamiento"
            autoComplete="off"
            value={busqueda}
            onChange={(e) => {
              setBusqueda(e.target.value);
            }}
          />
          <Lista lifts={filtrar(todos, busqueda)} alAbrir={abrir} />
        </>
      )}
    </div>
  );
}

/** Cada palabra escrita tiene que estar en el nombre, en cualquier orden. */
function filtrar(todos: Lift[], busqueda: string): Lift[] {
  const palabras = claveEjercicio(busqueda).split(' ');
  return todos.filter((l) => palabras.every((p) => l.clave.includes(p)));
}

function Lista(props: { lifts: Lift[]; alAbrir: (clave: string) => void }) {
  if (props.lifts.length === 0) {
    return (
      <p className={ui.tenue} role="status">
        Ningún levantamiento con ese nombre.
      </p>
    );
  }
  return (
    <>
      <ul className={propios.lista}>
        {props.lifts.map((lift) => (
          <Renglon
            key={lift.clave}
            lift={lift}
            alTocar={() => {
              props.alAbrir(lift.clave);
            }}
          />
        ))}
      </ul>
      <p className={ui.tenue}>
        Los que no dicen "1RM probado" son estimados a partir de tus series.
      </p>
    </>
  );
}

function Renglon({ lift, alTocar }: { lift: Lift; alTocar: () => void }) {
  const maximo = maximoDe(lift.marcas);
  return (
    <li>
      <button className={propios.renglon} onClick={alTocar}>
        <span className={propios.nombre}>
          <b>{lift.nombre}</b>
          <span className={ui.tenue}>
            {maximo ? origen(maximo, lift.porMano) : 'Solo series de más de 10 reps'}
          </span>
        </span>
        <span className={propios.maximo}>{maximo ? `${String(maximo.valor)} lb` : '—'}</span>
        <Icono nombre="derecha" />
      </button>
    </li>
  );
}
