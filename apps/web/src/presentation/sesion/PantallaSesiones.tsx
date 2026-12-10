import type { Sesion, SesionCrossfit, SesionRepository } from '@irongrind/core';
import type { ReactNode } from 'react';
import styles from '../App.module.css';
import { SelectorRutina } from '../calendario/SelectorRutina';
import { DiaAparte } from '../crossfit/DiaAparte';
import type { useWorkouts } from '../crossfit/useWorkouts';
import { clases } from '../ui/clases';
import ui from '../ui/controles.module.css';
import estilosSesion from './Sesion.module.css';
import { SesionActiva } from './SesionActiva';
import type { DispositivoServicios } from './useSesionActiva';
import type { useSesionAbierta } from './useSesionAbierta';

interface Props {
  visible: boolean;
  sesiones: Sesion[];
  workouts: SesionCrossfit[];
  seleccion: ReturnType<typeof useSesionAbierta>;
  repositorio: SesionRepository;
  dispositivo: DispositivoServicios;
  ilegibles: number;
  noImportada: boolean;
  crossfit: Pick<ReturnType<typeof useWorkouts>, 'borrar' | 'noBorrado' | 'fallo'>;
  alImportar: () => void;
}

export function PantallaSesiones(props: Props) {
  const { sesiones, workouts } = props;
  const { abierta, diaAparte, elegir, verDia } = props.seleccion;
  const selector = (
    <SelectorRutina
      sesiones={sesiones}
      workouts={workouts}
      actualId={abierta?.id ?? null}
      diaAparte={diaAparte}
      alElegir={elegir}
      alVerDia={verDia}
    />
  );
  function borrar(id: string) {
    props.crossfit.borrar(id);
    const deEseDia = sesiones.find((s) => s.plan.fecha === diaAparte);
    const quedan = workouts.some((w) => w.fecha === diaAparte && w.id !== id);
    if (deEseDia && !quedan) elegir(deEseDia.id);
  }
  const aparte = diaAparte ? (
    <DiaAparte
      key={diaAparte}
      visible={props.visible}
      dia={diaAparte}
      workouts={workouts.filter((w) => w.fecha === diaAparte)}
      selector={selector}
      alBorrar={borrar}
    />
  ) : null;
  return (
    <>
      <Avisos {...props} />
      {abierta ? (
        <SesionActiva
          key={abierta.id}
          visible={props.visible}
          sesion={abierta}
          diaAparte={aparte}
          sesiones={sesiones}
          repositorio={props.repositorio}
          dispositivo={props.dispositivo}
          selector={selector}
        />
      ) : (
        <SinRutinas aparte={aparte} alImportar={props.alImportar} />
      )}
    </>
  );
}

/** Sin rutinas de gym todavía puede haber workouts de CrossFit que ver. */
function SinRutinas({ aparte, alImportar }: { aparte: ReactNode; alImportar: () => void }) {
  if (aparte) return <div className={styles.sobreMenu}>{aparte}</div>;
  return (
    <>
      <p className={ui.tenue}>Todavía no hay sesiones. Importa tu primera rutina.</p>
      <div className={estilosSesion.pie}>
        <button className={clases(ui.boton, ui.primario)} onClick={alImportar}>
          Importar rutina
        </button>
      </div>
    </>
  );
}

function Avisos(props: Pick<Props, 'ilegibles' | 'noImportada' | 'crossfit'>) {
  return (
    <>
      {props.ilegibles > 0 && (
        <p role="alert" className={ui.aviso}>
          {props.ilegibles} sesión(es) no se pudieron leer.
        </p>
      )}
      {props.noImportada && (
        <p role="alert" className={ui.aviso}>
          No se pudo guardar la rutina importada. Inténtalo de nuevo.
        </p>
      )}
      {props.crossfit.fallo && (
        <p role="alert" className={ui.aviso}>
          No se pudieron cargar tus workouts de CrossFit.
        </p>
      )}
      {props.crossfit.noBorrado && (
        <p role="alert" className={ui.aviso}>
          No se pudo borrar el workout. Inténtalo de nuevo.
        </p>
      )}
    </>
  );
}
