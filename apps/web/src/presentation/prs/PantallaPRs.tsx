import {
  claveEjercicio,
  lifts,
  wods,
  type Lift,
  type MarcaRepository,
  type Preferencias,
  type Sesion,
  type SesionCrossfit,
  type Wod,
} from '@irongrind/core';
import { useState } from 'react';
import styles from '../App.module.css';
import { AnotarWorkout } from '../crossfit/anotar/AnotarWorkout';
import { workoutVacio } from '../crossfit/anotar/borrador';
import { Opciones } from '../crossfit/anotar/Campos';
import type { useWorkouts } from '../crossfit/useWorkouts';
import { hoy } from '../formato';
import { clases } from '../ui/clases';
import ui from '../ui/controles.module.css';
import { AgregarPR } from './AgregarPR';
import { DetalleLift } from './DetalleLift';
import { DetalleWod } from './DetalleWod';
import { ListaLifts } from './ListaLifts';
import { ListaWods } from './ListaWods';
import propios from './Prs.module.css';
import { useMarcas } from './useMarcas';

interface Props {
  /** Falso cuando se está en otra pestaña. */
  visible: boolean;
  sesiones: Sesion[];
  workouts: SesionCrossfit[];
  crossfit: ReturnType<typeof useWorkouts>;
  repositorio: MarcaRepository;
  preferencias: Preferencias;
}

type Cual = 'lifts' | 'wods';

/** Las dos listas, algo abierto de ellas o una de las pantallas de agregar. */
type Vista =
  | { en: 'lista' }
  | { en: 'lift'; clave: string }
  | { en: 'wod'; clave: string }
  | { en: 'agregarPR' }
  | { en: 'agregarWod' };

function useVista() {
  const [vista, setVista] = useState<Vista>({ en: 'lista' });
  const [cual, setCual] = useState<Cual>('lifts');
  // Cada lista recuerda lo que se buscó y filtró en ella, también al regresar de un detalle.
  const [busquedas, setBusquedas] = useState({ lifts: '', wods: '' });
  const [filtros, setFiltros] = useState({ lifts: 'todos', wods: 'todos' });
  const ir = (nueva: Vista) => {
    setVista(nueva);
    window.scrollTo(0, 0);
  };
  const volver = () => {
    ir({ en: 'lista' });
  };
  const busqueda = (de: Cual) => ({
    busqueda: busquedas[de],
    alBuscar: (texto: string) => {
      setBusquedas({ ...busquedas, [de]: texto });
    },
    filtro: filtros[de],
    alFiltrar: (filtro: string) => {
      setFiltros({ ...filtros, [de]: filtro });
    },
  });
  return { vista, ir, volver, cual, setCual, busqueda };
}

type Navegacion = ReturnType<typeof useVista>;

export function PantallaPRs(props: Props) {
  const aMano = useMarcas(props.repositorio);
  const navegacion = useVista();
  const todos = lifts(props.sesiones, props.workouts, aMano.marcas);
  const hechos = wods(props.workouts);

  if (navegacion.vista.en === 'agregarWod') {
    return (
      <AnotarWorkout
        inicial={workoutVacio(hoy())}
        id={null}
        regreso="PRs"
        sesiones={props.sesiones}
        workouts={props.workouts}
        alGuardar={(workout) => {
          props.crossfit.guardar(workout, null);
          // La fuerza no sale en WODs: se muestra donde sí quedó.
          if (workout.bloques.every((b) => b.formato === 'fuerza')) navegacion.setCual('lifts');
          navegacion.volver();
        }}
        alSalir={navegacion.volver}
      />
    );
  }
  return (
    <div className={styles.sobreMenu}>
      <Aviso texto={aMano.aviso} />
      <Aviso
        texto={
          props.crossfit.noGuardado ? 'No se pudo guardar el workout. Inténtalo de nuevo.' : null
        }
      />
      <Contenido {...props} navegacion={navegacion} lifts={todos} wods={hechos} aMano={aMano} />
    </div>
  );
}

function Contenido(
  props: Props & {
    navegacion: Navegacion;
    lifts: Lift[];
    wods: Wod[];
    aMano: ReturnType<typeof useMarcas>;
  },
) {
  const { navegacion, aMano } = props;
  const { vista, ir, volver } = navegacion;
  if (vista.en === 'agregarPR') {
    return (
      <AgregarPR
        visible={props.visible}
        lifts={props.lifts}
        sesiones={props.sesiones}
        workouts={props.workouts}
        alSalir={volver}
        alGuardar={(marca) => {
          aMano.crear(marca);
          ir({ en: 'lift', clave: claveEjercicio(marca.nombre) });
        }}
      />
    );
  }
  const lift = vista.en === 'lift' && props.lifts.find((l) => l.clave === vista.clave);
  if (lift) {
    return (
      <DetalleLift
        key={lift.clave}
        visible={props.visible}
        lift={lift}
        alVolver={volver}
        alBorrar={aMano.borrar}
      />
    );
  }
  const wod = vista.en === 'wod' && props.wods.find((w) => w.clave === vista.clave);
  if (wod) return <DetalleWod visible={props.visible} wod={wod} alVolver={volver} />;
  return <Inicio {...props} />;
}

function Inicio(props: {
  navegacion: Navegacion;
  lifts: Lift[];
  wods: Wod[];
  preferencias: Preferencias;
}) {
  const { cual, setCual, ir, busqueda } = props.navegacion;
  return (
    <>
      <h1 className={propios.titulo}>PRs</h1>
      <Opciones
        etiqueta="Qué récords ver"
        opciones={[
          ['lifts', 'Lifts'],
          ['wods', 'WODs'],
        ]}
        elegida={cual}
        alElegir={setCual}
      />
      {cual === 'lifts' ? (
        <ListaLifts
          lifts={props.lifts}
          preferencias={props.preferencias}
          {...busqueda('lifts')}
          alAbrir={(clave) => {
            ir({ en: 'lift', clave });
          }}
        />
      ) : (
        <ListaWods
          wods={props.wods}
          preferencias={props.preferencias}
          {...busqueda('wods')}
          alAbrir={(clave) => {
            ir({ en: 'wod', clave });
          }}
        />
      )}
      <button
        className={clases(ui.boton, ui.primario)}
        onClick={() => {
          ir({ en: cual === 'lifts' ? 'agregarPR' : 'agregarWod' });
        }}
      >
        {cual === 'lifts' ? '+ Agregar PR' : '+ Agregar WOD'}
      </button>
    </>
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
