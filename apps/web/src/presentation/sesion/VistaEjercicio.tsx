import {
  enPausa,
  nombreEnUso,
  obtenerRegistroEjercicio,
  seriesPrevias,
  type EjercicioPlan,
  type Preferencias,
  type RegistroSesion,
  type Sesion,
  type Unidad,
} from '@irongrind/core';
import { TarjetaEjercicio } from '../ejercicio/TarjetaEjercicio';
import type { Cambiar } from '../ejercicio/tipos';
import { CintaPausa } from './CintaPausa';
import { Reloj } from './Reloj';
import styles from './Sesion.module.css';
import { useUnidades } from './useUnidades';
import { Regreso } from './Regreso';

interface Props {
  sesion: Sesion;
  sesiones: Sesion[];
  registro: RegistroSesion;
  ejercicio: EjercicioPlan;
  preferencias: Preferencias;
  cambiar: Cambiar;
  alMarcar: (indice: number) => void;
  alVolver: () => void;
  alReanudar: () => void;
}

export function VistaEjercicio({ sesion, registro, ejercicio, ...resto }: Props) {
  const unidades = useUnidades(resto.preferencias);
  const unidad = unidades.unidadDe(ejercicio);
  const suyo = obtenerRegistroEjercicio(registro, ejercicio.id);
  const posicion = sesion.plan.ejercicios.indexOf(ejercicio) + 1;
  return (
    <>
      <Regreso alVolver={resto.alVolver}>
        <span className={styles.posicion}>
          {posicion} de {sesion.plan.ejercicios.length}
          {registro.inicio && (
            <>
              {' · '}
              {enPausa(registro) && <span className={styles.enPausa}>En pausa · </span>}
              <Reloj registro={registro} />
            </>
          )}
        </span>
        <Unidades
          nombre={nombreEnUso(ejercicio, suyo)}
          unidad={unidad}
          alElegir={(u) => {
            unidades.elegir(ejercicio, u);
          }}
        />
      </Regreso>
      {enPausa(registro) && <CintaPausa alReanudar={resto.alReanudar} />}
      <TarjetaEjercicio
        key={ejercicio.id}
        ejercicio={ejercicio}
        registro={suyo}
        unidad={unidad}
        previas={seriesPrevias(resto.sesiones, sesion, nombreEnUso(ejercicio, suyo))}
        cambiar={resto.cambiar}
        alMarcar={resto.alMarcar}
      />
    </>
  );
}

function Unidades(props: { nombre: string; unidad: Unidad; alElegir: (unidad: Unidad) => void }) {
  return (
    <div className={styles.unidades} role="group" aria-label={`Unidad de ${props.nombre}`}>
      {(['lb', 'kg'] as const).map((u) => (
        <button
          key={u}
          aria-pressed={props.unidad === u}
          onClick={() => {
            props.alElegir(u);
          }}
        >
          {u}
        </button>
      ))}
    </div>
  );
}
