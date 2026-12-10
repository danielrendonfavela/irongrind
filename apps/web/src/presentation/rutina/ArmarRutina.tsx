import {
  empezar,
  ejercicioBorrador,
  sesionDesdeBorrador,
  type RutinaBorrador,
  type Sesion,
  type SesionCrossfit,
  type SesionNueva,
} from '@irongrind/core';
import { useState } from 'react';
import styles from '../App.module.css';
import { agruparPorDia } from '../calendario/dias';
import { CampoFecha } from '../crossfit/anotar/CampoFecha';
import { Descartar } from '../crossfit/anotar/Descartar';
import { Regreso } from '../sesion/Regreso';
import { clases } from '../ui/clases';
import ui from '../ui/controles.module.css';
import { Ejercicios } from './Ejercicios';
import propios from './Rutina.module.css';

interface Props {
  fecha: string;
  sesiones: Sesion[];
  workouts: SesionCrossfit[];
  alGuardar: (sesion: SesionNueva) => void;
  alSalir: () => void;
}

function useRutina({ fecha, alGuardar }: Props) {
  const [inicial] = useState<RutinaBorrador>(() => ({
    fecha,
    titulo: '',
    ejercicios: [ejercicioBorrador()],
  }));
  const [rutina, setRutina] = useState(inicial);
  const [errores, setErrores] = useState<string[]>([]);

  function guardar(yaMismo: boolean) {
    const lista = sesionDesdeBorrador(rutina);
    if (!lista.ok) {
      setErrores(lista.errores);
      return;
    }
    const { plan, registro } = lista.valor;
    alGuardar({ plan, registro: yaMismo ? empezar(registro, new Date()) : registro });
  }

  return { rutina, setRutina, errores, guardar, cambiada: rutina !== inicial };
}

export function ArmarRutina(props: Props) {
  const { rutina, setRutina, errores, guardar, cambiada } = useRutina(props);
  const [saliendo, setSaliendo] = useState(false);
  return (
    <div className={styles.sobreMenu}>
      <Regreso
        alVolver={() => {
          if (cambiada) setSaliendo(true);
          else props.alSalir();
        }}
      />
      <input
        className={propios.titulo}
        aria-label="Nombre de la rutina"
        placeholder="Nombre de la rutina"
        autoComplete="off"
        value={rutina.titulo}
        onChange={(e) => {
          setRutina({ ...rutina, titulo: e.target.value });
        }}
      />
      <CampoFecha
        fecha={rutina.fecha}
        porDia={agruparPorDia(props.sesiones, props.workouts)}
        alCambiar={(fecha) => {
          setRutina({ ...rutina, fecha });
        }}
      />
      <Ejercicios
        ejercicios={rutina.ejercicios}
        sesiones={props.sesiones}
        alCambiar={(ejercicios) => {
          setRutina({ ...rutina, ejercicios });
        }}
      />
      <Acciones errores={errores} alGuardar={guardar} />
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

function Acciones(props: { errores: string[]; alGuardar: (yaMismo: boolean) => void }) {
  return (
    <>
      {props.errores.length > 0 && (
        <div role="alert" className={ui.aviso}>
          {props.errores.map((error) => (
            <div key={error}>{error}</div>
          ))}
        </div>
      )}
      <div className={propios.acciones}>
        <button
          type="button"
          className={clases(ui.boton, ui.primario)}
          onClick={() => {
            props.alGuardar(true);
          }}
        >
          Empezar sesión
        </button>
        <button
          type="button"
          className={ui.boton}
          onClick={() => {
            props.alGuardar(false);
          }}
        >
          Guardar
        </button>
      </div>
    </>
  );
}
