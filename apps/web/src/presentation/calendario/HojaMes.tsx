import type { Sesion } from '@irongrind/core';
import { useRef, useState } from 'react';
import { bajar } from './bajar';
import { Hoja } from './Hoja';
import styles from './HojaMes.module.css';
import { MESES_LARGOS, sumarMeses } from './fechas';
import { Meses, Mes } from './Mes';
import { Icono } from './Icono';

/** Lo que hay que arrastrar el dedo para pasar de mes. */
const ARRASTRE = 50;

/** De mes en mes, o de año en año al elegir mes, sin salir de donde hay rutinas. */
function pasos(p: {
  mes: string;
  eligiendo: boolean;
  primero: string;
  ultimo: string;
  irA: (mes: string) => void;
}) {
  const anio = p.mes.slice(0, 4);
  const desde = p.eligiendo ? `${anio}-01` : p.mes;
  const hasta = p.eligiendo ? `${anio}-12` : p.mes;
  const puede = (hacia: number) => (hacia < 0 ? desde > p.primero : hasta < p.ultimo);

  function mover(hacia: -1 | 1) {
    if (!puede(hacia)) return;
    const nuevo = sumarMeses(p.mes, hacia * (p.eligiendo ? 12 : 1));
    // Al saltar un año se puede caer fuera: se queda en el borde.
    p.irA([p.primero, nuevo, p.ultimo].sort()[1] ?? p.mes);
  }

  return { puede, mover };
}

interface Props {
  inicial: string;
  primero: string;
  ultimo: string;
  porDia: Map<string, Sesion[]>;
  elegido: string;
  alTocar: (dia: string) => void;
  alCerrar: () => void;
}

export function HojaMes({ inicial, primero, ultimo, alCerrar, ...dias }: Props) {
  const [mes, setMes] = useState(inicial);
  const [eligiendo, setEligiendo] = useState(false);
  const anio = mes.slice(0, 4);
  const { puede, mover } = pasos({ mes, eligiendo, primero, ultimo, irA: setMes });

  return (
    <Hoja etiqueta="Calendario" alCerrar={alCerrar}>
      <div className={styles.cabeza}>
        <button
          className={styles.titulo}
          onClick={() => {
            setEligiendo(!eligiendo);
          }}
        >
          <span className={styles.grande}>
            {eligiendo ? anio : MESES_LARGOS[Number(mes.slice(5)) - 1]}
          </span>
          <span className={styles.chico}>
            {eligiendo ? 'Elegir mes' : anio}
            <Icono nombre={eligiendo ? 'arriba' : 'abajo'} />
          </span>
        </button>
        <Flechas eligiendo={eligiendo} puede={puede} mover={mover} />
      </div>
      <Deslizable alDeslizar={mover}>
        <Cuerpo
          {...dias}
          mes={mes}
          eligiendo={eligiendo}
          alElegirMes={(elegido) => {
            setMes(elegido);
            setEligiendo(false);
          }}
        />
      </Deslizable>
    </Hoja>
  );
}

type PropsCuerpo = Pick<Props, 'porDia' | 'elegido' | 'alTocar'> & {
  mes: string;
  eligiendo: boolean;
  alElegirMes: (mes: string) => void;
};

function Cuerpo({ mes, eligiendo, alElegirMes, ...dias }: PropsCuerpo) {
  if (eligiendo) {
    return (
      <Meses anio={mes.slice(0, 4)} actual={mes} porDia={dias.porDia} alElegir={alElegirMes} />
    );
  }
  return (
    <Mes
      mes={mes}
      {...dias}
      alTocar={(dia, origen) => {
        bajar(origen, () => {
          dias.alTocar(dia);
        });
      }}
    />
  );
}

function Flechas(props: {
  eligiendo: boolean;
  puede: (hacia: number) => boolean;
  mover: (hacia: -1 | 1) => void;
}) {
  const unidad = props.eligiendo ? 'Año' : 'Mes';
  return (
    <div className={styles.flechas}>
      {([-1, 1] as const).map((hacia) => (
        <button
          key={hacia}
          className={styles.flecha}
          aria-label={`${unidad} ${hacia < 0 ? 'anterior' : 'siguiente'}`}
          disabled={!props.puede(hacia)}
          onClick={() => {
            props.mover(hacia);
          }}
        >
          <Icono nombre={hacia < 0 ? 'izquierda' : 'derecha'} />
        </button>
      ))}
    </div>
  );
}

function Deslizable(props: { alDeslizar: (hacia: -1 | 1) => void; children: React.ReactNode }) {
  const inicio = useRef(0);
  return (
    <div
      className={styles.cuerpo}
      onTouchStart={(e) => {
        inicio.current = e.touches[0]?.clientX ?? 0;
      }}
      onTouchEnd={(e) => {
        const avance = (e.changedTouches[0]?.clientX ?? 0) - inicio.current;
        if (Math.abs(avance) > ARRASTRE) props.alDeslizar(avance > 0 ? -1 : 1);
      }}
    >
      {props.children}
    </div>
  );
}
