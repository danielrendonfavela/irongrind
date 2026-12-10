import { buscarEnCatalogo } from '@irongrind/core';
import { useState } from 'react';
import styles from './Anotar.module.css';

/** El nombre de un ejercicio, con los del catálogo que coinciden con lo escrito. */
export function NombreEjercicio({
  valor,
  alCambiar,
}: {
  valor: string;
  alCambiar: (nombre: string) => void;
}) {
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
