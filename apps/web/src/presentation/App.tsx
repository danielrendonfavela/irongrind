import type { Autenticacion, Portapapeles, SesionRepository, Usuario } from '@irongrind/core';
import { useEffect, useMemo, useState } from 'react';
import styles from './App.module.css';
import { Entrada } from './Entrada';
import { PantallaSesiones } from './sesion/PantallaSesiones';
import type { DispositivoServicios } from './sesion/SesionActiva';
import ui from './ui/controles.module.css';

export interface Servicios extends DispositivoServicios {
  autenticacion: Autenticacion;
  portapapeles: Portapapeles;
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
          <PantallaSesiones
            usuarioId={usuario.id}
            repositorio={repositorio}
            dispositivo={servicios}
          />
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
