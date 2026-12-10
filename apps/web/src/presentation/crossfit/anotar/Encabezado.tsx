import { otrasVeces, prepararCrossfit, type Sesion, type SesionCrossfit } from '@irongrind/core';
import { useState } from 'react';
import { agruparPorDia } from '../../calendario/dias';
import { mesDe, sumarMeses } from '../../calendario/fechas';
import { HojaMes } from '../../calendario/HojaMes';
import { Icono } from '../../calendario/Icono';
import { fechaLarga, hoy } from '../../formato';
import { clases } from '../../ui/clases';
import ui from '../../ui/controles.module.css';
import { datosDeResultado } from '../textos';
import styles from './Anotar.module.css';
import { con, limpiar, type Borrador } from './borrador';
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
      <Fecha {...props} />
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

function Fecha({ borrador, sesiones, workouts, alCambiar }: Props) {
  const [abierta, setAbierta] = useState(false);
  const mes = mesDe(borrador.fecha);
  // Dos años hacia atrás alcanzan para pasar en limpio lo viejo.
  const [primero = mes] = [mes, sumarMeses(mesDe(hoy()), -24)].sort();
  const ultimo = [mes, mesDe(hoy())].sort().at(-1) ?? mes;
  return (
    <>
      <span className={ui.eyebrow}>Fecha</span>
      <button
        type="button"
        className={clases(ui.boton, styles.fecha)}
        onClick={() => {
          setAbierta(true);
        }}
      >
        {borrador.fecha === hoy() ? 'Hoy, ' : ''}
        {fechaLarga(borrador.fecha)}
        <Icono nombre="abajo" />
      </button>
      {abierta && (
        <HojaMes
          inicial={mes}
          primero={primero}
          ultimo={ultimo}
          porDia={agruparPorDia(sesiones, workouts)}
          elegido={borrador.fecha}
          alTocar={(fecha) => {
            setAbierta(false);
            alCambiar({ ...borrador, fecha });
          }}
          alCerrar={() => {
            setAbierta(false);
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
  const marca = anterior.resultado && datosDeResultado(anterior.resultado)[0]?.valor;
  const detalle = [anterior.nombre, fechaLarga(anterior.fecha), marca].filter(Boolean);
  return (
    <p className={styles.repetido} role="status">
      <b>Ya hiciste este workout</b>
      <span>{detalle.join(' · ')}</span>
    </p>
  );
}
