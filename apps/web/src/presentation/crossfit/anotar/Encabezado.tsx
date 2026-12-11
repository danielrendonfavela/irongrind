import { otrasVeces, prepararCrossfit, type Sesion, type SesionCrossfit } from '@irongrind/core';
import { agruparPorDia } from '../../calendario/dias';
import { fechaLarga } from '../../formato';
import ui from '../../ui/controles.module.css';
import { datosDeResultado } from '../textos';
import styles from './Anotar.module.css';
import { con, limpiar, type Borrador } from './borrador';
import { CampoFecha } from './CampoFecha';
import { Campo, CampoCantidad, Opciones } from './Campos';

interface Props {
  borrador: Borrador;
  sesiones: Sesion[];
  workouts: SesionCrossfit[];
  alCambiar: (borrador: Borrador) => void;
}

function grupo(personas: number): 'solo' | 'pareja' | 'equipo' {
  if (personas === 1) return 'solo';
  return personas === 2 ? 'pareja' : 'equipo';
}

/** Lo que vale para todo el workout: nombre, fecha y con quién. */
export function DatosGenerales(props: Props) {
  const { borrador, alCambiar } = props;
  const conQuien = grupo(borrador.personas);
  return (
    <>
      <Campo
        etiqueta="Nombre (opcional)"
        ayuda="Fran, Murph…"
        valor={borrador.nombre ?? ''}
        alCambiar={(nombre) => {
          alCambiar(con(borrador, 'nombre', nombre));
        }}
      />
      <CampoFecha
        fecha={borrador.fecha}
        porDia={agruparPorDia(props.sesiones, props.workouts)}
        alCambiar={(fecha) => {
          alCambiar({ ...borrador, fecha });
        }}
      />
      <span className={ui.eyebrow}>¿Con quién?</span>
      <Opciones
        etiqueta="¿Con quién?"
        opciones={[
          ['solo', 'Solo'],
          ['pareja', 'En parejas'],
          ['equipo', 'En equipo'],
        ]}
        elegida={conQuien}
        alElegir={(elegida) => {
          // Volver a tocar "En equipo" no debe olvidar cuántos eran.
          if (elegida === conQuien) return;
          alCambiar({ ...borrador, personas: { solo: 1, pareja: 2, equipo: 3 }[elegida] });
        }}
      />
      {conQuien === 'equipo' && (
        <CampoCantidad
          etiqueta="¿Cuántos eran?"
          valor={borrador.personas}
          alCambiar={(personas) => {
            if (personas && personas > 2) alCambiar({ ...borrador, personas });
          }}
        />
      )}
    </>
  );
}

/** Avisa si ya se hizo ese workout, aunque entonces tuviera otro nombre. */
export function YaLoHiciste(props: {
  borrador: Borrador;
  id: string | null;
  workouts: SesionCrossfit[];
}) {
  const escrito = prepararCrossfit(limpiar(props.borrador));
  if (!escrito.ok) return null;
  const [anterior] = otrasVeces(props.workouts, { ...escrito.valor, id: props.id ?? '' });
  if (!anterior) return null;
  const cap = escrito.valor.bloques[anterior.bloque]?.timeCapSeg;
  const marca = anterior.resultado && datosDeResultado(anterior.resultado, cap)[0]?.valor;
  const detalle = [anterior.nombre, fechaLarga(anterior.fecha), marca].filter(Boolean);
  return (
    <p className={styles.repetido} role="status">
      <b>Ya hiciste este workout</b>
      <span>{detalle.join(' · ')}</span>
    </p>
  );
}
