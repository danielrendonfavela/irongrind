import type { Autenticacion } from '@irongrind/core';
import { useState } from 'react';
import { clases } from '../ui/clases';
import ui from '../ui/controles.module.css';
import { Disco } from './Disco';
import styles from './Entrada.module.css';
import { Nombre } from './Nombre';

export function Entrada({ autenticacion }: { autenticacion: Autenticacion }) {
  const [fallo, setFallo] = useState(false);

  async function entrar() {
    setFallo(false);
    try {
      await autenticacion.entrarConGoogle();
    } catch {
      setFallo(true);
    }
  }

  return (
    <div className={styles.entrada}>
      <div className={styles.columna}>
        <div className={styles.disco}>
          <Disco />
        </div>
        <div className={styles.pie}>
          <Nombre />
          <p className={clases(styles.frase, styles.sube)}>Todo suma.</p>
          <div className={clases(styles.acciones, styles.sube)}>
            {fallo && (
              <p role="alert" className={ui.aviso}>
                No se pudo entrar. Intenta de nuevo.
              </p>
            )}
            <button className={styles.boton} onClick={() => void entrar()}>
              <IconoGoogle />
              Entrar con Google
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function IconoGoogle() {
  return (
    <svg className={styles.google} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 10.2v3.9h5.500c-.200 1.400-1.700 4.100-5.500 4.100-3.300 0-6-2.700-6-6.200s2.700-6.200 6-6.200c1.900 0 3.100.800 3.800 1.500l2.600-2.500C16.700 3.200 14.600 2.200 12 2.200 6.600 2.200 2.200 6.600 2.200 12s4.400 9.800 9.800 9.800c5.700 0 9.400-4 9.400-9.600 0-.600-.100-1.100-.200-1.600z" />
    </svg>
  );
}
