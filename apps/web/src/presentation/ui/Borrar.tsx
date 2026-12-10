import { useState } from 'react';
import { bajar } from '../calendario/bajar';
import { Hoja } from '../calendario/Hoja';
import ui from './controles.module.css';

/** Un botón de borrar que pregunta antes: no se puede deshacer. */
export function Borrar(props: { boton: string; pregunta: string; alBorrar: () => void }) {
  const [preguntando, setPreguntando] = useState(false);
  const cerrar = () => {
    setPreguntando(false);
  };
  return (
    <>
      <button
        className={ui.boton}
        onClick={() => {
          setPreguntando(true);
        }}
      >
        {props.boton}
      </button>
      {preguntando && (
        <Hoja etiqueta={props.boton} alCerrar={cerrar}>
          <h2 className={ui.titulo2}>{props.pregunta}</h2>
          <p className={ui.tenue}>No se puede deshacer.</p>
          <button
            className={ui.boton}
            onClick={(e) => {
              bajar(e.currentTarget, () => {
                cerrar();
                props.alBorrar();
              });
            }}
          >
            Sí, borrar
          </button>
          <button
            className={ui.boton}
            onClick={(e) => {
              bajar(e.currentTarget, cerrar);
            }}
          >
            Cancelar
          </button>
        </Hoja>
      )}
    </>
  );
}
