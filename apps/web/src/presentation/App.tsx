import type {
  Autenticacion,
  ConexionAsistente,
  CrossfitRepository,
  MarcaRepository,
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
  marcasDe: (usuarioId: string) => MarcaRepository;
}

/** Los datos de la cuenta que entró; nulo mientras no haya una. */
function useRepositorios(servicios: Servicios, usuarioId: string | undefined) {
  const { repositorioDe, crossfitDe, marcasDe } = servicios;
  return useMemo(
    () =>
      usuarioId
        ? {
            repositorio: repositorioDe(usuarioId),
            crossfit: crossfitDe(usuarioId),
            marcas: marcasDe(usuarioId),
          }
        : null,
    [usuarioId, repositorioDe, crossfitDe, marcasDe],
  );
}

export function App({ servicios }: { servicios: Servicios }) {
  const { autenticacion } = servicios;
  // `undefined` mientras se sabe si ya había una cuenta abierta.
  const [usuario, setUsuario] = useState<Usuario | null | undefined>(undefined);
  useEffect(() => autenticacion.observar(setUsuario), [autenticacion]);
  const repositorios = useRepositorios(servicios, usuario?.id);

  return (
    <main className={styles.pagina}>
      {/* En la sesión el espacio es para la rutina. */}
      {(usuario === null || servicios.solicitudDeAcceso) && <p className={ui.eyebrow}>IronGrind</p>}
      {usuario === undefined && <EsqueletoSesiones />}
      {usuario === null && <Entrada autenticacion={autenticacion} />}
      {usuario && repositorios && (
        <Contenido
          servicios={servicios}
          usuario={usuario}
          {...repositorios}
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
  marcas: MarcaRepository;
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
      marcas={props.marcas}
      dispositivo={servicios}
      alSalir={alSalir}
    />
  );
}
