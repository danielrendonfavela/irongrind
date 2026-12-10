import {
  editarSerie,
  pesoParaMostrar,
  type Rir,
  type SerieRegistrada,
  type Unidad,
} from '@irongrind/core';
import { useState } from 'react';
import { bajar } from '../calendario/bajar';
import { Hoja } from '../calendario/Hoja';
import { clases } from '../ui/clases';
import ui from '../ui/controles.module.css';
import { CampoNumero } from './CampoNumero';
import styles from './Ejercicio.module.css';
import type { Cambiar } from './tipos';
import { textoRir } from './textos';

const RIRS: Rir[] = [0, 1, 2, 3, 4];

interface Props {
  serie: SerieRegistrada;
  etiqueta: string;
  indice: number;
  ejercicioId: string;
  unidad: Unidad;
  maximo: number | null;
  cambiar: Cambiar;
  alMarcar: (indice: number) => void;
}

export function FilaSerie({ serie, etiqueta, indice, ...resto }: Props) {
  const { ejercicioId, unidad, maximo, cambiar, alMarcar } = resto;
  const peso = serie.peso === null ? null : pesoParaMostrar(serie.peso, serie.unidad, unidad);
  return (
    <tr className={clases(serie.hecha && styles.hecha, serie.aproximacion && styles.aproximacion)}>
      <td className={styles.numero}>{etiqueta}</td>
      <td>
        <CampoNumero
          etiqueta={`Peso serie ${etiqueta}`}
          valor={peso}
          alCambiar={(nuevo) => {
            cambiar((r) => editarSerie(r, ejercicioId, indice, { peso: nuevo, unidad }));
          }}
        />
      </td>
      <td>
        <CampoNumero
          etiqueta={`Cantidad serie ${etiqueta}`}
          entero
          valor={serie.cantidad}
          alCambiar={(cantidad) => {
            cambiar((r) => editarSerie(r, ejercicioId, indice, { cantidad }));
          }}
        />
      </td>
      <td className={styles.maximo}>{maximo ?? '—'}</td>
      <td>
        <SelectorRir
          etiqueta={etiqueta}
          rir={serie.rir}
          alElegir={(rir) => {
            cambiar((r) => editarSerie(r, ejercicioId, indice, { rir }));
          }}
        />
      </td>
      <td>
        <Palomita
          etiqueta={etiqueta}
          hecha={serie.hecha}
          alTocar={() => {
            alMarcar(indice);
          }}
        />
      </td>
    </tr>
  );
}

function SelectorRir(props: {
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

function Palomita(props: { etiqueta: string; hecha: boolean; alTocar: () => void }) {
  return (
    <button
      className={styles.palomita}
      aria-label={`Marcar serie ${props.etiqueta}`}
      aria-pressed={props.hecha}
      onClick={props.alTocar}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 12.5l4.5 4.5L19 7.5" />
      </svg>
    </button>
  );
}
