import {
  estadoDeSesion,
  type ConexionAsistente,
  type CrossfitRepository,
  type MarcaRepository,
  type Portapapeles,
  type Sesion,
  type SesionesGuardadas,
  type SesionNueva,
  type SesionRepository,
} from '@irongrind/core';
import { useEffect, useState, type ReactNode } from 'react';
import { Ajustes } from './ajustes/Ajustes';
import styles from './App.module.css';
import { useWorkouts } from './crossfit/useWorkouts';
import { Importar } from './importar/Importar';
import { useImportar } from './importar/useImportar';
import { Menu, type Pestana } from './menu/Menu';
import { PantallaPRs } from './prs/PantallaPRs';
import { EsqueletoSesiones } from './sesion/EsqueletoSesiones';
import { PantallaSesiones } from './sesion/PantallaSesiones';
import { useSesionAbierta } from './sesion/useSesionAbierta';
import type { DispositivoServicios } from './sesion/useSesionActiva';
import { clases } from './ui/clases';
import ui from './ui/controles.module.css';

interface Props {
  usuarioId: string;
  repositorio: SesionRepository;
  crossfit: CrossfitRepository;
  marcas: MarcaRepository;
  dispositivo: DispositivoServicios & {
    portapapeles: Portapapeles;
    conexionAsistente: ConexionAsistente;
  };
  alSalir: () => void;
}

function useSesiones(repositorio: SesionRepository) {
  const [guardadas, setGuardadas] = useState<SesionesGuardadas | null>(null);
  const [fallo, setFallo] = useState(false);
  useEffect(
    () =>
      repositorio.observar(setGuardadas, () => {
        setFallo(true);
      }),
    [repositorio],
  );
  return { guardadas, fallo };
}

/** Todo lo que se lee de la cuenta y lo que está elegido. */
function useDatos({ repositorio, crossfit, marcas, dispositivo }: Props) {
  const { guardadas, fallo } = useSesiones(repositorio);
  const sesiones = guardadas?.sesiones ?? [];
  const wods = useWorkouts(crossfit);
  const seleccion = useSesionAbierta(sesiones, wods.workouts, dispositivo.preferencias);
  const importacion = useImportar(repositorio, seleccion.elegir);
  const paraPRs = {
    sesiones,
    workouts: wods.workouts,
    crossfit: wods,
    repositorio: marcas,
    preferencias: dispositivo.preferencias,
  };
  return { guardadas, fallo, sesiones, wods, seleccion, importacion, paraPRs };
}

export function Principal(props: Props) {
  const { usuarioId, repositorio, dispositivo, alSalir } = props;
  const { guardadas, fallo, sesiones, wods, seleccion, importacion, paraPRs } = useDatos(props);
  const [pestana, setPestana] = useState<Pestana>('workouts');

  function irA(nueva: Pestana) {
    setPestana(nueva);
    window.scrollTo(0, 0);
  }

  if (fallo) return <SinAcceso usuarioId={usuarioId} alSalir={alSalir} />;
  // El gym no espera a CrossFit; solo se espera si no hay rutinas que mostrar mientras tanto.
  if (!guardadas || (sesiones.length === 0 && wods.cargando)) return <EsqueletoSesiones />;

  return (
    <>
      <Panel visible={pestana === 'workouts'}>
        <PantallaSesiones
          visible={pestana === 'workouts'}
          sesiones={sesiones}
          workouts={wods.workouts}
          crossfit={wods}
          seleccion={seleccion}
          repositorio={repositorio}
          dispositivo={dispositivo}
          ilegibles={guardadas.ilegibles.length + wods.ilegibles}
          noImportada={importacion.fallo}
          alCrearRutina={(nueva) => {
            importacion.guardar([nueva], !interrumpe(nueva, seleccion.abierta));
          }}
        />
      </Panel>
      <Panel visible={pestana === 'prs'}>
        <PantallaPRs visible={pestana === 'prs'} {...paraPRs} />
      </Panel>
      <Panel visible={pestana === 'ajustes'}>
        <PestanaAjustes
          sesiones={sesiones}
          importacion={importacion}
          dispositivo={dispositivo}
          alSalir={alSalir}
          alGuardado={() => {
            irA('workouts');
          }}
        />
      </Panel>
      <Menu activa={pestana} alElegir={irA} />
    </>
  );
}

/** Guardar una rutina para después no debe sacar de la sesión que está corriendo. */
function interrumpe(nueva: SesionNueva, abierta: Sesion | null): boolean {
  if (!abierta || estadoDeSesion(abierta.registro) !== 'en_curso') return false;
  return estadoDeSesion(nueva.registro) === 'planeada';
}

function PestanaAjustes(
  props: Pick<Props, 'dispositivo' | 'alSalir'> & {
    sesiones: Sesion[];
    importacion: ReturnType<typeof useImportar>;
    alGuardado: () => void;
  },
) {
  const { importacion, dispositivo } = props;
  return (
    <div className={styles.sobreMenu}>
      {importacion.importando ? (
        <Importar
          existentes={props.sesiones}
          portapapeles={dispositivo.portapapeles}
          alGuardar={(nuevas) => {
            importacion.guardar(nuevas);
            props.alGuardado();
          }}
          alCancelar={importacion.cerrar}
        />
      ) : (
        <Ajustes
          portapapeles={dispositivo.portapapeles}
          direccionAsistente={dispositivo.conexionAsistente.direccion}
          alImportar={importacion.abrir}
          alSalir={props.alSalir}
        />
      )}
    </div>
  );
}

/** Las pestañas ocultas siguen montadas: así la sesión y el descanso no se detienen. */
function Panel({ visible, children }: { visible: boolean; children: ReactNode }) {
  return (
    <div className={styles.panel} hidden={!visible}>
      {children}
    </div>
  );
}

/** Una cuenta fuera de la lista de permitidos llega aquí: el ID es lo que hay que agregar. */
function SinAcceso({ usuarioId, alSalir }: { usuarioId: string; alSalir: () => void }) {
  return (
    <>
      <div role="alert" className={ui.aviso}>
        <p>No se pudieron cargar tus sesiones. Puede que esta cuenta no tenga acceso todavía.</p>
        <p>
          ID de la cuenta: <b>{usuarioId}</b>
        </p>
      </div>
      <button className={clases(ui.boton, ui.chico)} onClick={alSalir}>
        Salir de la cuenta
      </button>
    </>
  );
}
