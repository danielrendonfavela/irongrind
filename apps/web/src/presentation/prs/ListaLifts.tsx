import { claveEjercicio, maximoDe, type Lift } from '@irongrind/core';
import { Icono } from '../calendario/Icono';
import ui from '../ui/controles.module.css';
import styles from './Prs.module.css';
import { origen } from './textos';

export function ListaLifts(props: {
  lifts: Lift[];
  busqueda: string;
  alBuscar: (busqueda: string) => void;
  alAbrir: (clave: string) => void;
}) {
  if (props.lifts.length === 0) {
    return (
      <p className={ui.tenue}>
        Aquí van tus récords. Aparecen cuando marques una serie con peso, anotes un workout o
        agregues un PR.
      </p>
    );
  }
  return (
    <>
      <input
        type="search"
        className={styles.buscar}
        aria-label="Buscar levantamiento"
        placeholder="Buscar levantamiento"
        autoComplete="off"
        value={props.busqueda}
        onChange={(e) => {
          props.alBuscar(e.target.value);
        }}
      />
      <Encontrados lifts={filtrar(props.lifts, props.busqueda)} alAbrir={props.alAbrir} />
    </>
  );
}

/** Cada palabra escrita tiene que estar en el nombre, en cualquier orden. */
function filtrar(todos: Lift[], busqueda: string): Lift[] {
  const palabras = claveEjercicio(busqueda).split(' ');
  return todos.filter((l) => palabras.every((p) => l.clave.includes(p)));
}

function Encontrados(props: { lifts: Lift[]; alAbrir: (clave: string) => void }) {
  if (props.lifts.length === 0) {
    return (
      <p className={ui.tenue} role="status">
        Ningún levantamiento con ese nombre.
      </p>
    );
  }
  return (
    <>
      <ul className={styles.lista}>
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
      <button className={styles.renglon} onClick={alTocar}>
        <span className={styles.nombre}>
          <b>{lift.nombre}</b>
          <span className={ui.tenue}>
            {maximo ? origen(maximo, lift.porMano) : 'Solo series de más de 10 reps'}
          </span>
        </span>
        <span className={styles.maximo}>{maximo ? `${String(maximo.valor)} lb` : '—'}</span>
        <Icono nombre="derecha" />
      </button>
    </li>
  );
}
