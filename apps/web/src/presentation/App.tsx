import type { Autenticacion, SesionRepository, Usuario } from '@irongrind/core';
import { useEffect, useMemo, useState } from 'react';
import styles from './App.module.css';
import { Entrada } from './Entrada';
import { ListaSesiones } from './sesiones/ListaSesiones';

interface Props {
  autenticacion: Autenticacion;
  repositorioDe: (usuarioId: string) => SesionRepository;
}

export function App({ autenticacion, repositorioDe }: Props) {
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
      <p className={styles.eyebrow}>IronGrind</p>
      {usuario === undefined && <p>Cargando…</p>}
      {usuario === null && <Entrada autenticacion={autenticacion} />}
      {usuario && repositorio && (
        <>
          <ListaSesiones repositorio={repositorio} />
          <button className={styles.boton} onClick={() => void autenticacion.salir()}>
            Salir de {usuario.nombre}
          </button>
        </>
      )}
    </main>
  );
}
