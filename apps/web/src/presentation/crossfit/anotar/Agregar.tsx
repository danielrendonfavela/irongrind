import { useState } from 'react';
import { bajar } from '../../calendario/bajar';
import { Hoja } from '../../calendario/Hoja';
import { Icono } from '../../calendario/Icono';
import { clases } from '../../ui/clases';
import ui from '../../ui/controles.module.css';
import styles from './Anotar.module.css';

interface Props {
  /** Falso cuando la pantalla ya tiene otra acción principal. */
  principal: boolean;
  alCrossfit: () => void;
  alGym: () => void;
}

/** "+ Agregar workout" y la hoja donde se elige de qué es. */
export function Agregar({ principal, alCrossfit, alGym }: Props) {
  const [abierta, setAbierta] = useState(false);
  return (
    <>
      <button
        type="button"
        className={clases(ui.boton, principal && ui.primario)}
        onClick={() => {
          setAbierta(true);
        }}
      >
        + Agregar workout
      </button>
      {abierta && (
        <HojaAgregar
          alCrossfit={alCrossfit}
          alGym={alGym}
          alCerrar={() => {
            setAbierta(false);
          }}
        />
      )}
    </>
  );
}

function HojaAgregar(props: Omit<Props, 'principal'> & { alCerrar: () => void }) {
  const opciones = [
    { texto: 'CrossFit', icono: 'kettlebell', elegir: props.alCrossfit },
    { texto: 'Gym', icono: 'mancuerna', elegir: props.alGym },
  ] as const;
  return (
    <Hoja etiqueta="Agregar workout" alCerrar={props.alCerrar}>
      <h2 className={ui.titulo2}>¿Qué vas a agregar?</h2>
      {opciones.map((opcion) => (
        <button
          key={opcion.texto}
          type="button"
          className={clases(ui.boton, styles.opcion)}
          onClick={(e) => {
            bajar(e.currentTarget, () => {
              props.alCerrar();
              opcion.elegir();
            });
          }}
        >
          <Icono nombre={opcion.icono} />
          {opcion.texto}
        </button>
      ))}
      <button
        type="button"
        className={styles.enlace}
        onClick={(e) => {
          bajar(e.currentTarget, props.alCerrar);
        }}
      >
        Cancelar
      </button>
    </Hoja>
  );
}
