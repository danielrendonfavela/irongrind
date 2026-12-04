import type {
  Autenticacion,
  ConexionAsistente,
  Portapapeles,
  SesionRepository,
  Usuario,
} from '@irongrind/core';
import { useEffect, useMemo, useState } from 'react';
import styles from './App.module.css';
import { ConectarAsistente } from './conectar/ConectarAsistente';
import { Entrada } from './Entrada';
import { PantallaSesiones } from './sesion/PantallaSesiones';
import type { DispositivoServicios } from './sesion/SesionActiva';
import ui from './ui/controles.module.css';

export interface Servicios extends DispositivoServicios {
  autenticacion: Autenticacion;
  portapapeles: Portapapeles;
  conexionAsistente: ConexionAsistente;
  /** Presente cuando la app se abrió para autorizar a un asistente. */
  solicitudDeAcceso: string | null;
  repositorioDe: (usuarioId: string) => SesionRepository;
}

export function App({ servicios }: { servicios: Servicios }) {
  const { autenticacion, repositorioDe } = servicios;
  // `undefined` mientras se sabe si ya había una cuenta abierta.
  const [usuario, setUsuario] = useState<Usuario | null | undefined>(undefined);
  useEffect(() => autenticacion.observar(setUsuario), [autenticacion]);
  const usuarioId = usuario?.id;
  const repositorio = useMemo(
    () => (usuarioId ? repositorioDe(usuarioId) : null),
    [usuarioId, repositorioDe],
  );

  return (
    <main className={styles.pagina}>
      <p className={ui.eyebrow}>IronGrind</p>
      {usuario === undefined && <p>Cargando…</p>}
      {usuario === null && <Entrada autenticacion={autenticacion} />}
      {usuario && repositorio && (
        <>
          <Contenido servicios={servicios} usuario={usuario} repositorio={repositorio} />
          <button
            className={[ui.boton, ui.chico].join(' ')}
            onClick={() => void autenticacion.salir()}
          >
            Salir de {usuario.nombre}
          </button>
        </>
      )}
    </main>
  );
}

function Contenido(props: {
  servicios: Servicios;
  usuario: Usuario;
  repositorio: SesionRepository;
}) {
  const { servicios, usuario, repositorio } = props;
  if (servicios.solicitudDeAcceso) {
    return (
      <ConectarAsistente
        solicitud={servicios.solicitudDeAcceso}
        nombre={usuario.nombre}
        conexion={servicios.conexionAsistente}
      />
    );
  }
  return (
    <PantallaSesiones usuarioId={usuario.id} repositorio={repositorio} dispositivo={servicios} />
  );
}
