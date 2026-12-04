import {
  agregarSerie,
  alternarAlternativa,
  alternarOmitido,
  quitarSerie,
  type EjercicioPlan,
  type RegistroEjercicio,
} from '@irongrind/core';
import { clases } from '../ui/clases';
import ui from '../ui/controles.module.css';
import type { Cambiar } from './tipos';

interface Props {
  ejercicio: EjercicioPlan;
  registro: RegistroEjercicio;
  cambiar: Cambiar;
}

export function AccionesEjercicio({ ejercicio, registro, cambiar }: Props) {
  const { id, alternativa } = ejercicio;
  const boton = clases(ui.boton, ui.chico);
  const aplicar = (accion: typeof agregarSerie) => () => {
    cambiar((r) => accion(r, id));
  };
  return (
    <div className={ui.fila}>
      {!registro.omitido && (
        <button className={boton} onClick={aplicar(agregarSerie)}>
          + Serie
        </button>
      )}
      {!registro.omitido && registro.series.length > 1 && (
        <button className={boton} onClick={aplicar(quitarSerie)}>
          − Serie
        </button>
      )}
      {alternativa && (
        <button className={boton} onClick={aplicar(alternarAlternativa)}>
          {registro.usaAlternativa ? 'Volver al original' : `Ocupado: usar ${alternativa}`}
        </button>
      )}
      <button className={boton} onClick={aplicar(alternarOmitido)}>
        {registro.omitido ? 'Retomar' : 'Omitir'}
      </button>
    </div>
  );
}
