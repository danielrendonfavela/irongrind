import type { Autenticacion } from '@irongrind/core';
import { useState } from 'react';
import styles from './App.module.css';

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
    <>
      <h1 className={styles.titulo}>Tus sesiones de gym</h1>
      <p>Entra para ver tu plan y registrar tus series.</p>
      <button className={[styles.boton, styles.primario].join(' ')} onClick={() => void entrar()}>
        Entrar con Google
      </button>
      {fallo && (
        <p role="alert" className={styles.aviso}>
          No se pudo entrar. Intenta de nuevo.
        </p>
      )}
    </>
  );
}
