import type { Sesion, SesionCrossfit, SesionRepository } from '@irongrind/core';
import type { ReactNode } from 'react';
import styles from '../App.module.css';
import { SelectorRutina } from '../calendario/SelectorRutina';
import { Agregar } from '../crossfit/anotar/Agregar';
import { AnotarWorkout } from '../crossfit/anotar/AnotarWorkout';
import { useAnotar } from '../crossfit/anotar/useAnotar';
import { DiaAparte } from '../crossfit/DiaAparte';
import type { useWorkouts } from '../crossfit/useWorkouts';
import ui from '../ui/controles.module.css';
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
  crossfit: ReturnType<typeof useWorkouts>;
  alImportar: () => void;
}

export function PantallaSesiones(props: Props) {
  const anotar = useAnotar(props.crossfit.guardar, props.seleccion.verDia);
  const { captura } = anotar;
  return (
    <>
      <Avisos {...props} />
      {/* Se oculta en vez de desmontarse: la sesión y el descanso siguen corriendo. */}
      <div className={styles.panel} hidden={captura !== null}>
        <Sesiones {...props} visible={props.visible && !captura} anotar={anotar} />
      </div>
      {captura && (
        <AnotarWorkout
          {...captura}
          sesiones={props.sesiones}
          workouts={props.workouts}
          alGuardar={anotar.guardar}
          alSalir={anotar.salir}
        />
      )}
    </>
  );
}

function Sesiones(props: Props & { anotar: ReturnType<typeof useAnotar> }) {
  const { sesiones, workouts, anotar } = props;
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
  const alCrossfit = () => {
    anotar.nuevo(diaAparte);
  };
  const agregar = (principal: boolean) => (
    <Agregar principal={principal} alCrossfit={alCrossfit} alGym={props.alImportar} />
  );
  const aparte = diaAparte ? (
    <DiaAparte
      key={diaAparte}
      visible={props.visible}
      dia={diaAparte}
      workouts={workouts.filter((w) => w.fecha === diaAparte)}
      selector={selector}
      agregar={agregar(true)}
      alCorregir={anotar.corregir}
      alBorrar={(id) => {
        borrar(props, id);
      }}
    />
  ) : null;

  if (!abierta) return <SinRutinas aparte={aparte} agregar={agregar(true)} />;
  return (
    <SesionActiva
      key={abierta.id}
      visible={props.visible}
      sesion={abierta}
      diaAparte={aparte}
      sesiones={sesiones}
      repositorio={props.repositorio}
      dispositivo={props.dispositivo}
      selector={selector}
      // "Empezar sesión" es la acción principal de esa pantalla.
      agregar={agregar(false)}
    />
  );
}

/** Si era lo único de CrossFit en un día con gym, se queda en ese día. */
function borrar({ crossfit, seleccion, sesiones, workouts }: Props, id: string) {
  crossfit.borrar(id);
  const { diaAparte } = seleccion;
  const deEseDia = sesiones.find((s) => s.plan.fecha === diaAparte);
  const quedan = workouts.some((w) => w.fecha === diaAparte && w.id !== id);
  if (deEseDia && !quedan) seleccion.elegir(deEseDia.id);
}

/** Sin rutinas de gym todavía puede haber workouts de CrossFit que ver. */
function SinRutinas({ aparte, agregar }: { aparte: ReactNode; agregar: ReactNode }) {
  return (
    <div className={styles.sobreMenu}>
      {aparte ?? (
        <>
          <p className={ui.tenue}>Todavía no hay sesiones.</p>
          {agregar}
        </>
      )}
    </div>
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
      {props.crossfit.noGuardado && (
        <p role="alert" className={ui.aviso}>
          No se pudo guardar el workout. Inténtalo de nuevo.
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
