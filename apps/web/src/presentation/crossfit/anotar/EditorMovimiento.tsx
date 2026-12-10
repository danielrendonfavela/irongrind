import { buscarEnCatalogo, comoSeAnota, type Movimiento } from '@irongrind/core';
import { useState } from 'react';
import ui from '../../ui/controles.module.css';
import styles from './Anotar.module.css';
import { con, leerLista } from './borrador';
import { Campo, Opciones } from './Campos';

interface Props<M extends Movimiento> {
  movimiento: M;
  /** El bloque va por esquema (21-15-9): la cantidad puede llevar guiones. */
  conEsquema: boolean;
  alCambiar: (movimiento: M) => void;
  alQuitar: () => void;
}

/** Al elegir otro ejercicio cambian las unidades que tienen sentido. */
function conNombre<M extends Movimiento>(movimiento: M, nombre: string): M {
  const { medidas } = comoSeAnota(nombre);
  const medida = medidas.includes(movimiento.medida) ? movimiento.medida : medidas[0];
  return { ...movimiento, nombre, medida: medida ?? 'reps' };
}

/** Un ejercicio: nombre, cuánto y con qué peso. Sirve para lo prescrito y para lo escalado. */
export function EditorMovimiento<M extends Movimiento>(props: Props<M>) {
  const { movimiento, alCambiar } = props;
  return (
    <div className={styles.movimiento}>
      <div className={styles.renglon}>
        <Nombre
          valor={movimiento.nombre}
          alCambiar={(nombre) => {
            alCambiar(conNombre(movimiento, nombre));
          }}
        />
        <button
          type="button"
          className={styles.quitar}
          aria-label={`Quitar ${movimiento.nombre || 'ejercicio'}`}
          onClick={props.alQuitar}
        >
          ✕
        </button>
      </div>
      <Medida {...props} />
    </div>
  );
}

function Nombre({ valor, alCambiar }: { valor: string; alCambiar: (nombre: string) => void }) {
  const [escribiendo, setEscribiendo] = useState(false);
  const sugerencias = escribiendo ? buscarEnCatalogo(valor).filter((n) => n !== valor) : [];
  return (
    <div className={styles.nombre}>
      <input
        aria-label="Ejercicio"
        placeholder="Escribe un ejercicio"
        autoComplete="off"
        value={valor}
        onChange={(e) => {
          setEscribiendo(true);
          alCambiar(e.target.value);
        }}
        onBlur={() => {
          setEscribiendo(false);
        }}
      />
      {sugerencias.length > 0 && (
        <ul className={styles.sugerencias}>
          {sugerencias.map((nombre) => (
            <li key={nombre}>
              <button
                type="button"
                // Sin esto el campo pierde el foco y la lista desaparece antes del toque.
                onPointerDown={(e) => {
                  e.preventDefault();
                }}
                onClick={() => {
                  setEscribiendo(false);
                  alCambiar(nombre);
                }}
              >
                {nombre}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Medida<M extends Movimiento>(props: Props<M>) {
  const { movimiento, conEsquema, alCambiar } = props;
  const { medidas, conPeso } = comoSeAnota(movimiento.nombre);
  const varias = conEsquema || (movimiento.cantidad?.length ?? 0) > 1;
  return (
    <>
      <div className={styles.dos}>
        <Campo
          etiqueta={movimiento.medida === 'reps' ? 'Reps' : 'Cuánto'}
          teclado={varias ? 'text' : 'decimal'}
          valor={movimiento.cantidad?.join('-') ?? ''}
          alCambiar={(texto) => {
            alCambiar(con(movimiento, 'cantidad', leerLista(texto)));
          }}
        />
        {(conPeso || movimiento.peso) && <Peso {...props} />}
      </div>
      <Unidades {...props} medidas={medidas} />
    </>
  );
}

function Unidades<M extends Movimiento>(props: Props<M> & { medidas: M['medida'][] }) {
  if (props.medidas.length < 2) return null;
  return (
    <Opciones
      etiqueta="Unidad"
      opciones={props.medidas.map((m) => [m, m] as const)}
      elegida={props.movimiento.medida}
      alElegir={(medida) => {
        props.alCambiar({ ...props.movimiento, medida });
      }}
    />
  );
}

function Peso<M extends Movimiento>({ movimiento, alCambiar }: Props<M>) {
  const otra = movimiento.unidadPeso === 'lb' ? 'kg' : 'lb';
  return (
    <div className={styles.peso}>
      <Campo
        etiqueta="Peso"
        teclado="decimal"
        valor={movimiento.peso?.join('-') ?? ''}
        alCambiar={(texto) => {
          alCambiar(con(movimiento, 'peso', leerLista(texto)));
        }}
      />
      <button
        type="button"
        className={ui.chip}
        aria-label={`Peso en ${movimiento.unidadPeso}, cambiar a ${otra}`}
        onClick={() => {
          alCambiar({ ...movimiento, unidadPeso: otra });
        }}
      >
        {movimiento.unidadPeso}
      </button>
    </div>
  );
}
