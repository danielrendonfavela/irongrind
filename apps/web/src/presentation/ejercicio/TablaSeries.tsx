import {
  etiquetasSeries,
  maximoPrevio,
  type EjercicioPlan,
  type RegistroEjercicio,
  type SerieAnterior,
  type Unidad,
} from '@irongrind/core';
import styles from './Ejercicio.module.css';
import { FilaSerie } from './FilaSerie';
import type { Cambiar } from './tipos';
import { ENCABEZADO } from './textos';

interface Props {
  ejercicio: EjercicioPlan;
  registro: RegistroEjercicio;
  unidad: Unidad;
  previas: SerieAnterior[];
  cambiar: Cambiar;
  alMarcar: (indice: number) => void;
}

export function TablaSeries({ ejercicio, registro, unidad, previas, cambiar, alMarcar }: Props) {
  const etiquetas = etiquetasSeries(registro.series);
  return (
    <>
      <table className={styles.tabla}>
        <thead>
          <tr>
            <th>#</th>
            <th>
              {unidad}
              {ejercicio.porMano && ' /mano'}
            </th>
            <th>{ENCABEZADO[ejercicio.medida]}</th>
            <th>Máx</th>
            <th>RIR</th>
            <th aria-label="Hecha" />
          </tr>
        </thead>
        <tbody>
          {registro.series.map((serie, indice) => (
            <FilaSerie
              // Las series no tienen identidad propia: su posición es su identidad.
              key={indice}
              serie={serie}
              etiqueta={etiquetas[indice] ?? ''}
              indice={indice}
              ejercicioId={ejercicio.id}
              unidad={unidad}
              maximo={serie.aproximacion ? null : maximoPrevio(previas, serie)}
              cambiar={cambiar}
              alMarcar={alMarcar}
            />
          ))}
        </tbody>
      </table>
      {registro.series.some((s) => s.aproximacion) && (
        <p className={styles.nota}>
          Ap = serie de aproximación: calienta el patrón, no cuenta en series ni volumen.
        </p>
      )}
    </>
  );
}
