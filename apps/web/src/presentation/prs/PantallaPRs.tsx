import {
  claveEjercicio,
  lifts,
  maximoDe,
  type Lift,
  type MarcaRepository,
  type Sesion,
  type SesionCrossfit,
} from '@irongrind/core';
import { useState } from 'react';
import styles from '../App.module.css';
import { Icono } from '../calendario/Icono';
import { clases } from '../ui/clases';
import ui from '../ui/controles.module.css';
import { AgregarPR } from './AgregarPR';
import { DetalleLift } from './DetalleLift';
import propios from './Prs.module.css';
import { origen } from './textos';
import { useMarcas } from './useMarcas';

interface Props {
  /** Falso cuando se está en otra pestaña. */
  visible: boolean;
  sesiones: Sesion[];
  workouts: SesionCrossfit[];
  repositorio: MarcaRepository;
}

/** La lista, un levantamiento abierto o la pantalla de agregar. */
type Vista = { en: 'lista' } | { en: 'lift'; clave: string } | { en: 'agregar' };

function useVista() {
  const [vista, setVista] = useState<Vista>({ en: 'lista' });
  const ir = (nueva: Vista) => {
    setVista(nueva);
    window.scrollTo(0, 0);
  };
  return { vista, ir };
}

export function PantallaPRs(props: Props) {
  const aMano = useMarcas(props.repositorio);
  const { vista, ir } = useVista();
  const [busqueda, setBusqueda] = useState('');
  const todos = lifts(props.sesiones, props.workouts, aMano.marcas);
  const lift = vista.en === 'lift' ? todos.find((l) => l.clave === vista.clave) : undefined;
  const volver = () => {
    ir({ en: 'lista' });
  };

  return (
    <div className={styles.sobreMenu}>
      <Aviso texto={aMano.aviso} />
      {vista.en === 'agregar' && (
        <AgregarPR
          lifts={todos}
          sesiones={props.sesiones}
          workouts={props.workouts}
          alSalir={volver}
          alGuardar={(marca) => {
            aMano.crear(marca);
            ir({ en: 'lift', clave: claveEjercicio(marca.nombre) });
          }}
        />
      )}
      {lift && (
        <DetalleLift
          key={lift.clave}
          visible={props.visible}
          lift={lift}
          alVolver={volver}
          alBorrar={aMano.borrar}
        />
      )}
      {vista.en !== 'agregar' && !lift && (
        <Inicio
          todos={todos}
          busqueda={busqueda}
          alBuscar={setBusqueda}
          alAbrir={(clave) => {
            ir({ en: 'lift', clave });
          }}
          alAgregar={() => {
            ir({ en: 'agregar' });
          }}
        />
      )}
    </div>
  );
}

function Aviso({ texto }: { texto: string | null }) {
  if (!texto) return null;
  return (
    <p role="alert" className={ui.aviso}>
      {texto}
    </p>
  );
}

function Inicio(props: {
  todos: Lift[];
  busqueda: string;
  alBuscar: (busqueda: string) => void;
  alAbrir: (clave: string) => void;
  alAgregar: () => void;
}) {
  const { todos, busqueda } = props;
  return (
    <>
      <h1 className={propios.titulo}>PRs</h1>
      {todos.length === 0 ? (
        <p className={ui.tenue}>
          Aquí van tus récords. Aparecen cuando marques una serie con peso, anotes un workout o
          agregues un PR.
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
              props.alBuscar(e.target.value);
            }}
          />
          <Lista lifts={filtrar(todos, busqueda)} alAbrir={props.alAbrir} />
        </>
      )}
      <button className={clases(ui.boton, ui.primario)} onClick={props.alAgregar}>
        + Agregar PR
      </button>
    </>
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
