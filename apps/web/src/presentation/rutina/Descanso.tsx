import { useState } from 'react';
import { bajar } from '../calendario/bajar';
import { Hoja } from '../calendario/Hoja';
import { Dial } from '../crossfit/anotar/Dial';
import { reloj } from '../formato';
import { clases } from '../ui/clases';
import ui from '../ui/controles.module.css';

interface Props {
  segundos: number;
  alCambiar: (segundos: number) => void;
}

/** El descanso entre series: se toca y se elige en el dial. */
export function Descanso({ segundos, alCambiar }: Props) {
  const [abierto, setAbierto] = useState(false);
  return (
    <>
      <button
        type="button"
        className={ui.boton}
        aria-haspopup="dialog"
        onClick={() => {
          setAbierto(true);
        }}
      >
        Descanso {reloj(segundos)}
      </button>
      {abierto && (
        <HojaDescanso
          segundos={segundos}
          alCambiar={alCambiar}
          alCerrar={() => {
            setAbierto(false);
          }}
        />
      )}
    </>
  );
}

function HojaDescanso(props: Props & { alCerrar: () => void }) {
  const [elegido, setElegido] = useState(props.segundos);
  return (
    <Hoja etiqueta="Descanso" alCerrar={props.alCerrar}>
      <h2 className={ui.titulo2}>Descanso</h2>
      <Dial etiqueta="Descanso" sinHoras segundos={elegido} alCambiar={setElegido} />
      <button
        type="button"
        className={clases(ui.boton, ui.primario)}
        onClick={(e) => {
          bajar(e.currentTarget, () => {
            props.alCerrar();
            // Sin descanso no hay nada que cronometrar: se queda el de antes.
            if (elegido > 0) props.alCambiar(elegido);
          });
        }}
      >
        Listo
      </button>
    </Hoja>
  );
}
