import type { SesionesGuardadas, SesionRepository } from '@irongrind/core';
import { useEffect, useState } from 'react';
import styles from '../App.module.css';

/** Provisional: el paso 4 la reemplaza por la pantalla de la sesión. */
export function ListaSesiones({ repositorio }: { repositorio: SesionRepository }) {
  const [guardadas, setGuardadas] = useState<SesionesGuardadas | null>(null);
  const [fallo, setFallo] = useState(false);
  useEffect(
    () =>
      repositorio.observar(setGuardadas, () => {
        setFallo(true);
      }),
    [repositorio],
  );

  if (fallo) return <p role="alert">No se pudieron cargar tus sesiones. Recarga más tarde.</p>;
  if (!guardadas) return <p>Cargando sesiones…</p>;
  const { sesiones, ilegibles } = guardadas;

  return (
    <>
      <h1 className={styles.titulo}>
        {sesiones.length === 0 ? 'Todavía no hay sesiones' : 'Tus sesiones'}
      </h1>
      <ul className={styles.lista}>
        {sesiones.map((s) => (
          <li key={s.id}>
            {s.plan.fecha} · {s.plan.titulo}
          </li>
        ))}
      </ul>
      {ilegibles.length > 0 && (
        <p role="alert" className={styles.aviso}>
          {ilegibles.length} sesión(es) no se pudieron leer.
        </p>
      )}
    </>
  );
}
