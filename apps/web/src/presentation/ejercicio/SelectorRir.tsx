import type { Rir } from '@irongrind/core';
import { useState } from 'react';
import { bajar } from '../calendario/bajar';
import { Hoja } from '../calendario/Hoja';
import ui from '../ui/controles.module.css';
import styles from './Ejercicio.module.css';
import { textoRir } from './textos';

const RIRS: Rir[] = [0, 1, 2, 3, 4];

export function SelectorRir(props: {
  etiqueta: string;
  rir: Rir | null;
  alElegir: (rir: Rir | null) => void;
}) {
  const [abierto, setAbierto] = useState(false);
  const cerrar = () => {
    setAbierto(false);
  };
  const texto = (rir: Rir | null) => (rir === null ? '—' : textoRir(rir));
  return (
    <>
      <button
        className={styles.rir}
        aria-label={`RIR serie ${props.etiqueta}: ${texto(props.rir)}`}
        aria-haspopup="dialog"
        onClick={() => {
          setAbierto(true);
        }}
      >
        {texto(props.rir)}
      </button>
      {abierto && (
        <Hoja etiqueta="RIR" alCerrar={cerrar}>
          <h2 className={ui.eyebrow}>RIR · reps que te quedaban</h2>
          <div className={styles.opcionesRir}>
            {[null, ...RIRS].map((rir) => (
              <button
                key={texto(rir)}
                className={ui.chip}
                aria-pressed={rir === props.rir}
                onClick={(e) => {
                  bajar(e.currentTarget, () => {
                    cerrar();
                    props.alElegir(rir);
                  });
                }}
              >
                {texto(rir)}
              </button>
            ))}
          </div>
        </Hoja>
      )}
    </>
  );
}
