import {
  editarSerie,
  pesoParaMostrar,
  type Rir,
  type SerieRegistrada,
  type Unidad,
} from '@irongrind/core';
import { clases } from '../ui/clases';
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
  return (
    <select
      aria-label={`RIR serie ${props.etiqueta}`}
      value={props.rir ?? ''}
      onChange={(e) => {
        props.alElegir(RIRS.find((x) => String(x) === e.target.value) ?? null);
      }}
    >
      <option value="">—</option>
      {RIRS.map((x) => (
        <option key={x} value={x}>
          {textoRir(x)}
        </option>
      ))}
    </select>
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
