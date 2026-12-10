import type { Sesion, SesionCrossfit, SesionNueva, SesionRepository } from '@irongrind/core';
import { useState, type ReactNode } from 'react';
import styles from '../App.module.css';
import { SelectorRutina } from '../calendario/SelectorRutina';
import { Agregar } from '../crossfit/anotar/Agregar';
import { AnotarWorkout } from '../crossfit/anotar/AnotarWorkout';
import { useAnotar } from '../crossfit/anotar/useAnotar';
import { DiaAparte } from '../crossfit/DiaAparte';
import type { useWorkouts } from '../crossfit/useWorkouts';
import { hoy } from '../formato';
import { ArmarRutina } from '../rutina/ArmarRutina';
import ui from '../ui/controles.module.css';
import { Avisos } from './Avisos';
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
  alCrearRutina: (sesion: SesionNueva) => void;
}

export function PantallaSesiones(props: Props) {
  const anotar = useAnotar(props.crossfit.guardar, props.seleccion.verDia);
  const { captura } = anotar;
  // La fecha con la que se abrió la pantalla de armar una rutina; nulo si está cerrada.
  const [armando, setArmando] = useState<string | null>(null);
  const abrirRutina = (fecha: string | null) => {
    setArmando(fecha);
    window.scrollTo(0, 0);
  };
  const tapada = captura !== null || armando !== null;
  return (
    <>
      <Avisos {...props} />
      {/* Se oculta en vez de desmontarse: la sesión y el descanso siguen corriendo. */}
      <div className={styles.panel} hidden={tapada}>
        <Sesiones
          {...props}
          visible={props.visible && !tapada}
          anotar={anotar}
          alGym={() => {
            abrirRutina(props.seleccion.diaAparte ?? hoy());
          }}
        />
      </div>
      {armando && (
        <ArmarRutina
          fecha={armando}
          sesiones={props.sesiones}
          workouts={props.workouts}
          alGuardar={(sesion) => {
            abrirRutina(null);
            props.alCrearRutina(sesion);
          }}
          alSalir={() => {
            abrirRutina(null);
          }}
        />
      )}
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

function Sesiones(props: Props & { anotar: ReturnType<typeof useAnotar>; alGym: () => void }) {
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
    <Agregar principal={principal} alCrossfit={alCrossfit} alGym={props.alGym} />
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
