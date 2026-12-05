import type { Autenticacion } from '@irongrind/core';
import { useState } from 'react';
import styles from './App.module.css';
import { clases } from './ui/clases';
import ui from './ui/controles.module.css';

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
      <h1 className={styles.titulo}>Tus sesiones de gym</h1>
      <p>Entra para ver tu plan y registrar tus series.</p>
      <button className={clases(ui.boton, ui.primario)} onClick={() => void entrar()}>
        Entrar con Google
      </button>
      {fallo && (
        <p role="alert" className={ui.aviso}>
          No se pudo entrar. Intenta de nuevo.
        </p>
      )}
    </div>
  );
}
