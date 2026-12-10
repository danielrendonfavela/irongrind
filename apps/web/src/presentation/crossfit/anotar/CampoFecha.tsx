import { useState } from 'react';
import type { DelDia } from '../../calendario/dias';
import { mesDe, sumarMeses } from '../../calendario/fechas';
import { HojaMes } from '../../calendario/HojaMes';
import { Icono } from '../../calendario/Icono';
import { fechaLarga, hoy } from '../../formato';
import { clases } from '../../ui/clases';
import ui from '../../ui/controles.module.css';
import styles from './Anotar.module.css';

/** La fecha, que se elige en el calendario del mes. */
export function CampoFecha(props: {
  fecha: string;
  porDia: Map<string, DelDia>;
  alCambiar: (fecha: string) => void;
}) {
  const [abierta, setAbierta] = useState(false);
  const mes = mesDe(props.fecha);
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
        {props.fecha === hoy() ? 'Hoy, ' : ''}
        {fechaLarga(props.fecha)}
        <Icono nombre="abajo" />
      </button>
      {abierta && (
        <HojaMes
          inicial={mes}
          primero={primero}
          ultimo={ultimo}
          porDia={props.porDia}
          elegido={props.fecha}
          alTocar={(fecha) => {
            setAbierta(false);
            props.alCambiar(fecha);
          }}
          alCerrar={() => {
            setAbierta(false);
          }}
        />
      )}
    </>
  );
}
