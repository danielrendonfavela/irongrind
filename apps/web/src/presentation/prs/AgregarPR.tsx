import {
  claveEjercicio,
  MAXIMO_DE_REPS,
  maximoDe,
  nombreDeCatalogo,
  type Lift,
  type MarcaAMano,
  type Sesion,
  type SesionCrossfit,
} from '@irongrind/core';
import { useState } from 'react';
import { agruparPorDia } from '../calendario/dias';
import { CampoFecha } from '../crossfit/anotar/CampoFecha';
import { CampoCantidad } from '../crossfit/anotar/Campos';
import { NombreEjercicio } from '../crossfit/anotar/NombreEjercicio';
import { hoy } from '../formato';
import { Regreso } from '../sesion/Regreso';
import { useRegresarConElDedo } from '../sesion/useRegresarConElDedo';
import { clases } from '../ui/clases';
import ui from '../ui/controles.module.css';
import styles from './Prs.module.css';
import { efectoDe } from './textos';

interface Props {
  /** Falso cuando se está en otra pestaña. */
  visible: boolean;
  lifts: Lift[];
  sesiones: Sesion[];
  workouts: SesionCrossfit[];
  alGuardar: (marca: Omit<MarcaAMano, 'id'>) => void;
  alSalir: () => void;
}

interface Escrito {
  nombre: string;
  fecha: string;
  peso: number | undefined;
  reps: number | undefined;
}

export function AgregarPR(props: Props) {
  const [escrito, setEscrito] = useState<Escrito>(() => ({
    nombre: '',
    fecha: hoy(),
    peso: undefined,
    reps: undefined,
  }));
  const [falta, setFalta] = useState<string | null>(null);
  useRegresarConElDedo(props.visible, props.alSalir);

  function guardar() {
    const { nombre, fecha, peso, reps } = escrito;
    if (!nombre.trim() || !peso || !reps) {
      setFalta('Faltan datos: levantamiento, peso y reps.');
      return;
    }
    // Con más reps no sale un máximo: la marca no se vería en ningún lado.
    if (reps > MAXIMO_DE_REPS) {
      setFalta(`Un PR es de ${String(MAXIMO_DE_REPS)} reps o menos.`);
      return;
    }
    props.alGuardar({
      nombre: nombreDeCatalogo(nombre.trim()),
      fecha,
      peso,
      unidad: 'lb',
      reps,
    });
  }

  return (
    <>
      <Regreso texto="PRs" alVolver={props.alSalir} />
      <h1 className={styles.titulo}>Nuevo PR</h1>
      <Campos {...props} escrito={escrito} alCambiar={setEscrito} />
      <Efecto lifts={props.lifts} escrito={escrito} />
      {falta && (
        <p role="alert" className={ui.aviso}>
          {falta}
        </p>
      )}
      <button className={clases(ui.boton, ui.primario)} onClick={guardar}>
        Guardar
      </button>
    </>
  );
}

function Campos(props: Props & { escrito: Escrito; alCambiar: (escrito: Escrito) => void }) {
  const { escrito, alCambiar } = props;
  return (
    <>
      <span className={ui.eyebrow}>Levantamiento</span>
      <NombreEjercicio
        valor={escrito.nombre}
        alCambiar={(nombre) => {
          alCambiar({ ...escrito, nombre });
        }}
      />
      <div className={styles.dos}>
        <CampoCantidad
          decimales
          etiqueta="Peso (lb)"
          valor={escrito.peso}
          alCambiar={(peso) => {
            alCambiar({ ...escrito, peso });
          }}
        />
        <CampoCantidad
          etiqueta="Reps"
          valor={escrito.reps}
          alCambiar={(reps) => {
            alCambiar({ ...escrito, reps });
          }}
        />
      </div>
      <CampoFecha
        fecha={escrito.fecha}
        porDia={agruparPorDia(props.sesiones, props.workouts)}
        alCambiar={(fecha) => {
          alCambiar({ ...escrito, fecha });
        }}
      />
    </>
  );
}

/** Al momento: qué máximo sale de esa serie y si supera el récord. */
function Efecto({ lifts, escrito }: { lifts: Lift[]; escrito: Escrito }) {
  const { peso, reps, fecha } = escrito;
  if (!escrito.nombre.trim() || !peso || !reps) return null;
  const clave = claveEjercicio(nombreDeCatalogo(escrito.nombre.trim()));
  const anteriores = lifts.find((l) => l.clave === clave)?.marcas ?? [];
  const nueva = { fecha, peso, reps };
  const { titulo, valor, nota } = efectoDe(
    maximoDe(anteriores),
    maximoDe([nueva]),
    maximoDe([...anteriores, nueva]),
  );
  return (
    <div className={styles.efecto} aria-live="polite">
      <span className={ui.eyebrow}>{titulo}</span>
      <b>{valor}</b>
      <span className={ui.tenue}>{nota}</span>
    </div>
  );
}
