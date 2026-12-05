import {
  agregarSerie,
  alternarAlternativa,
  alternarOmitido,
  indiceAQuitar,
  quitarSerie,
  type EjercicioPlan,
  type RegistroEjercicio,
} from '@irongrind/core';
import { clases } from '../ui/clases';
import ui from '../ui/controles.module.css';
import { entrarUltima, salirFila } from './animarSerie';
import styles from './Ejercicio.module.css';
import type { Cambiar } from './tipos';

interface Props {
  ejercicio: EjercicioPlan;
  registro: RegistroEjercicio;
  cambiar: Cambiar;
}

export function ControlSeries({ ejercicio, registro, cambiar }: Props) {
  const { id } = ejercicio;
  return (
    <div className={styles.control}>
      <button
        aria-label="Quitar serie"
        disabled={registro.series.length <= 1}
        onClick={(e) => {
          salirFila(e.currentTarget, indiceAQuitar(registro.series), () => {
            cambiar((r) => quitarSerie(r, id));
          });
        }}
      >
        −
      </button>
      <button
        aria-label="Agregar serie"
        onClick={(e) => {
          cambiar((r) => agregarSerie(r, id));
          entrarUltima(e.currentTarget);
        }}
      >
        +
      </button>
    </div>
  );
}

export function BotonAlternativa({ ejercicio, registro, cambiar }: Props) {
  const { id, alternativa } = ejercicio;
  if (!alternativa) return null;
  return (
    <button
      className={clases(ui.boton, ui.chico)}
      onClick={() => {
        cambiar((r) => alternarAlternativa(r, id));
      }}
    >
      {registro.usaAlternativa ? 'Volver al original' : `Ocupado: usar ${alternativa}`}
    </button>
  );
}

export function EnlaceOmitir({ ejercicio, registro, cambiar }: Props) {
  return (
    <button
      className={styles.omitir}
      onClick={() => {
        cambiar((r) => alternarOmitido(r, ejercicio.id));
      }}
    >
      {registro.omitido ? 'Retomar ejercicio' : 'Omitir ejercicio'}
    </button>
  );
}
