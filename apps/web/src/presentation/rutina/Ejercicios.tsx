import { ejercicioBorrador, type EjercicioBorrador, type Sesion } from '@irongrind/core';
import { clases } from '../ui/clases';
import { PaginaEjercicio } from './PaginaEjercicio';
import styles from './Rutina.module.css';
import { useCarrusel } from './useCarrusel';

const letra = (i: number) => String.fromCharCode(65 + i);

/** Un ejercicio por página: se desliza de lado, o se salta con las letras de arriba. */
export function Ejercicios(props: {
  ejercicios: EjercicioBorrador[];
  sesiones: Sesion[];
  alCambiar: (ejercicios: EjercicioBorrador[]) => void;
}) {
  const { ejercicios, alCambiar } = props;
  const { carrusel, actual, ir, alDeslizar } = useCarrusel(ejercicios.length);
  return (
    <>
      <Indice
        total={ejercicios.length}
        actual={actual}
        alIr={ir}
        alAgregar={() => {
          alCambiar([...ejercicios, ejercicioBorrador(ejercicios.at(-1)?.unidad)]);
        }}
      />
      <div ref={carrusel} className={styles.carrusel} onScroll={alDeslizar}>
        {ejercicios.map((ejercicio, i) => (
          <PaginaEjercicio
            key={i}
            letra={letra(i)}
            ejercicio={ejercicio}
            sesiones={props.sesiones}
            alCambiar={(nuevo) => {
              alCambiar(ejercicios.map((e, j) => (j === i ? nuevo : e)));
            }}
            alQuitar={
              ejercicios.length > 1
                ? () => {
                    alCambiar(ejercicios.filter((_, j) => j !== i));
                  }
                : undefined
            }
          />
        ))}
      </div>
    </>
  );
}

function Indice(props: {
  total: number;
  actual: number;
  alIr: (indice: number) => void;
  alAgregar: () => void;
}) {
  return (
    <nav className={styles.indice} aria-label="Ejercicios">
      {Array.from({ length: props.total }, (_, i) => (
        <button
          key={i}
          type="button"
          className={styles.letra}
          aria-label={`Ejercicio ${letra(i)}`}
          aria-current={i === props.actual}
          onClick={() => {
            props.alIr(i);
          }}
        >
          {letra(i)}
        </button>
      ))}
      <button
        type="button"
        className={clases(styles.letra, styles.agregar)}
        onClick={props.alAgregar}
      >
        + Ejercicio
      </button>
    </nav>
  );
}
