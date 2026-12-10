import type {
  Autenticacion,
  ConexionAsistente,
  CrossfitRepository,
  Portapapeles,
  SesionRepository,
  Usuario,
} from '@irongrind/core';
import { useEffect, useMemo, useState } from 'react';
import styles from './App.module.css';
import { ConectarAsistente } from './conectar/ConectarAsistente';
import { Entrada } from './Entrada';
import { Principal } from './Principal';
import { EsqueletoSesiones } from './sesion/EsqueletoSesiones';
import type { DispositivoServicios } from './sesion/useSesionActiva';
import ui from './ui/controles.module.css';

export interface Servicios extends DispositivoServicios {
  autenticacion: Autenticacion;
  portapapeles: Portapapeles;
  conexionAsistente: ConexionAsistente;
  /** Presente cuando la app se abrió para autorizar a un asistente. */
  solicitudDeAcceso: string | null;
  repositorioDe: (usuarioId: string) => SesionRepository;
  crossfitDe: (usuarioId: string) => CrossfitRepository;
}

export function App({ servicios }: { servicios: Servicios }) {
  const { autenticacion, repositorioDe, crossfitDe } = servicios;
  // `undefined` mientras se sabe si ya había una cuenta abierta.
  const [usuario, setUsuario] = useState<Usuario | null | undefined>(undefined);
  useEffect(() => autenticacion.observar(setUsuario), [autenticacion]);
  const usuarioId = usuario?.id;
  const repositorio = useMemo(
    () => (usuarioId ? repositorioDe(usuarioId) : null),
    [usuarioId, repositorioDe],
  );
  const crossfit = useMemo(
    () => (usuarioId ? crossfitDe(usuarioId) : null),
    [usuarioId, crossfitDe],
  );

  return (
    <main className={styles.pagina}>
      {/* En la sesión el espacio es para la rutina. */}
      {(usuario === null || servicios.solicitudDeAcceso) && <p className={ui.eyebrow}>IronGrind</p>}
      {usuario === undefined && <EsqueletoSesiones />}
      {usuario === null && <Entrada autenticacion={autenticacion} />}
      {usuario && repositorio && crossfit && (
        <Contenido
          servicios={servicios}
          usuario={usuario}
          repositorio={repositorio}
          crossfit={crossfit}
          alSalir={() => void autenticacion.salir()}
        />
      )}
    </main>
  );
}

function Contenido(props: {
  servicios: Servicios;
  usuario: Usuario;
  repositorio: SesionRepository;
  crossfit: CrossfitRepository;
  alSalir: () => void;
}) {
  const { servicios, usuario, repositorio, alSalir } = props;
  if (servicios.solicitudDeAcceso) {
    return (
      <>
        <ConectarAsistente
          solicitud={servicios.solicitudDeAcceso}
          nombre={usuario.nombre}
          conexion={servicios.conexionAsistente}
        />
        <button className={[ui.boton, ui.chico].join(' ')} onClick={alSalir}>
          Salir de {usuario.nombre}
        </button>
      </>
    );
  }
  return (
    <Principal
      usuarioId={usuario.id}
      repositorio={repositorio}
      crossfit={props.crossfit}
      dispositivo={servicios}
      alSalir={alSalir}
    />
  );
}
