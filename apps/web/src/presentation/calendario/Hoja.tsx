import { useEffect, useRef, type ReactNode } from 'react';
import { bajar } from './bajar';
import styles from './Hoja.module.css';

interface Props {
  etiqueta: string;
  alCerrar: () => void;
  children: ReactNode;
}

/** Sube desde abajo, encima de todo. Se abre al montarse: cerrarla es dejar de montarla. */
export function Hoja({ etiqueta, alCerrar, children }: Props) {
  const dialogo = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!dialogo.current?.open) dialogo.current?.showModal();
  }, []);
  return (
    <dialog
      ref={dialogo}
      className={styles.hoja}
      aria-label={etiqueta}
      onClose={alCerrar}
      onCancel={(e) => {
        e.preventDefault();
        bajar(e.currentTarget, alCerrar);
      }}
      // El contenido llena la hoja: un toque sobre el propio diálogo cayó en el fondo.
      onClick={(e) => {
        if (e.target === e.currentTarget) bajar(e.currentTarget, alCerrar);
      }}
    >
      <div className={styles.contenido}>{children}</div>
    </dialog>
  );
}
