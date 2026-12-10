import type { Sesion, SesionRepository } from '@irongrind/core';
import { SelectorRutina } from '../calendario/SelectorRutina';
import { clases } from '../ui/clases';
import ui from '../ui/controles.module.css';
import styles from './Sesion.module.css';
import { SesionActiva } from './SesionActiva';
import type { DispositivoServicios } from './useSesionActiva';

interface Props {
  visible: boolean;
  sesiones: Sesion[];
  abierta: Sesion | null | undefined;
  alElegir: (id: string) => void;
  repositorio: SesionRepository;
  dispositivo: DispositivoServicios;
  ilegibles: number;
  noImportada: boolean;
  alImportar: () => void;
}

export function PantallaSesiones(props: Props) {
  const { sesiones, abierta } = props;
  return (
    <>
      <Avisos ilegibles={props.ilegibles} noImportada={props.noImportada} />
      {abierta ? (
        <SesionActiva
          key={abierta.id}
          visible={props.visible}
          sesion={abierta}
          sesiones={sesiones}
          repositorio={props.repositorio}
          dispositivo={props.dispositivo}
          selector={
            <SelectorRutina sesiones={sesiones} actualId={abierta.id} alElegir={props.alElegir} />
          }
        />
      ) : (
        <SinSesiones alImportar={props.alImportar} />
      )}
    </>
  );
}

function SinSesiones({ alImportar }: { alImportar: () => void }) {
  return (
    <>
      <p className={ui.tenue}>Todavía no hay sesiones. Importa tu primera rutina.</p>
      <div className={styles.pie}>
        <button className={clases(ui.boton, ui.primario)} onClick={alImportar}>
          Importar rutina
        </button>
      </div>
    </>
  );
}

function Avisos({ ilegibles, noImportada }: { ilegibles: number; noImportada: boolean }) {
  return (
    <>
      {ilegibles > 0 && (
        <p role="alert" className={ui.aviso}>
          {ilegibles} sesión(es) no se pudieron leer.
        </p>
      )}
      {noImportada && (
        <p role="alert" className={ui.aviso}>
          No se pudo guardar la rutina importada. Inténtalo de nuevo.
        </p>
      )}
    </>
  );
}
