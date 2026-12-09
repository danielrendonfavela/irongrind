import type { Portapapeles, SesionesGuardadas, SesionRepository } from '@irongrind/core';
import { useEffect, useState } from 'react';
import { Importar } from '../importar/Importar';
import { useImportar } from '../importar/useImportar';
import { clases } from '../ui/clases';
import ui from '../ui/controles.module.css';
import { SelectorRutina } from '../calendario/SelectorRutina';
import { EsqueletoSesiones } from './EsqueletoSesiones';
import { SesionActiva } from './SesionActiva';
import { useSesionAbierta } from './useSesionAbierta';
import type { DispositivoServicios } from './useSesionActiva';

interface Props {
  usuarioId: string;
  repositorio: SesionRepository;
  dispositivo: DispositivoServicios & { portapapeles: Portapapeles };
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

export function PantallaSesiones({ usuarioId, repositorio, dispositivo, alSalir }: Props) {
  const { guardadas, fallo } = useSesiones(repositorio);
  const sesiones = guardadas?.sesiones ?? [];
  const { abierta, elegir } = useSesionAbierta(sesiones, dispositivo.preferencias);
  const importacion = useImportar(repositorio, elegir);

  if (fallo) {
    return (
      <>
        <SinAcceso usuarioId={usuarioId} />
        <BotonSalir alSalir={alSalir} />
      </>
    );
  }
  if (!guardadas) return <EsqueletoSesiones />;

  if (importacion.importando) {
    return (
      <Importar
        existentes={sesiones}
        portapapeles={dispositivo.portapapeles}
        alGuardar={importacion.guardar}
        alCancelar={importacion.cerrar}
      />
    );
  }

  return (
    <>
      <Avisos ilegibles={guardadas.ilegibles.length} noImportada={importacion.fallo} />
      {abierta ? (
        <SesionActiva
          key={abierta.id}
          sesion={abierta}
          sesiones={sesiones}
          repositorio={repositorio}
          dispositivo={dispositivo}
          selector={
            <SelectorRutina
              sesiones={sesiones}
              actualId={abierta.id}
              alElegir={elegir}
              alImportar={importacion.abrir}
              alSalir={alSalir}
            />
          }
        />
      ) : (
        <SinSesiones alImportar={importacion.abrir} alSalir={alSalir} />
      )}
    </>
  );
}

function BotonSalir({ alSalir }: { alSalir: () => void }) {
  return (
    <button className={clases(ui.boton, ui.chico)} onClick={alSalir}>
      Salir de la cuenta
    </button>
  );
}

function SinSesiones(props: { alImportar: () => void; alSalir: () => void }) {
  return (
    <>
      <p className={ui.tenue}>Todavía no hay sesiones. Importa tu primera rutina.</p>
      <button className={clases(ui.boton, ui.primario)} onClick={props.alImportar}>
        Importar rutina
      </button>
      <BotonSalir alSalir={props.alSalir} />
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

/** Una cuenta fuera de la lista de permitidos llega aquí: el ID es lo que hay que agregar. */
function SinAcceso({ usuarioId }: { usuarioId: string }) {
  return (
    <div role="alert" className={ui.aviso}>
      <p>No se pudieron cargar tus sesiones. Puede que esta cuenta no tenga acceso todavía.</p>
      <p>
        ID de la cuenta: <b>{usuarioId}</b>
      </p>
    </div>
  );
}
