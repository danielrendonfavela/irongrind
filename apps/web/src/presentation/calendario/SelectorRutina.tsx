import type { Sesion, SesionCrossfit } from '@irongrind/core';
import { useState } from 'react';
import { hoy } from '../formato';
import { agruparPorDia, DIA_LIBRE } from './dias';
import { lunesDe, MESES_LARGOS, mesDe, mesDeSemana, semanasEntre } from './fechas';
import { HojaDia } from './HojaDia';
import { HojaMes } from './HojaMes';
import { Icono } from './Icono';
import { Leyenda } from './Marcas';
import styles from './SelectorRutina.module.css';
import { Semanas } from './Semanas';

interface Props {
  sesiones: Sesion[];
  workouts: SesionCrossfit[];
  actualId: string | null;
  /** El día vacío o de CrossFit que se está viendo, si hay uno. */
  diaAparte: string | null;
  alElegir: (id: string) => void;
  alVerDia: (dia: string) => void;
}

type Abierta = { hoja: 'mes' } | { hoja: 'dia'; dia: string } | null;

/** La semana a la vista y lo que se abre desde ella. */
function useCalendario({ sesiones, workouts, actualId, diaAparte, alElegir, alVerDia }: Props) {
  const porDia = agruparPorDia(sesiones, workouts);
  const actual = sesiones.find((s) => s.id === actualId);
  const elegido = diaAparte ?? actual?.plan.fecha ?? hoy();
  // Hoy siempre está dentro, aunque no haya nada: desde ahí se mide dónde va uno.
  const dias = [...porDia.keys(), hoy()].sort();
  const semanas = semanasEntre(dias);
  const [lunes, setLunes] = useState(() => lunesDe(elegido));
  const [abierta, setAbierta] = useState<Abierta>(null);

  function elegir(id: string) {
    setAbierta(null);
    alElegir(id);
    window.scrollTo(0, 0);
  }

  function verDia(dia: string) {
    setAbierta(null);
    alVerDia(dia);
    window.scrollTo(0, 0);
  }

  function tocar(dia: string) {
    const { gym, crossfit } = porDia.get(dia) ?? DIA_LIBRE;
    const [primera, otra] = gym;
    setLunes(lunesDe(dia));
    if (otra || (primera && crossfit.length > 0)) setAbierta({ hoja: 'dia', dia });
    else if (primera) elegir(primera.id);
    else verDia(dia);
  }

  const rango = { primero: mesDe(dias[0] ?? elegido), ultimo: mesDe(dias.at(-1) ?? elegido) };
  const semana = { semanas, lunes, setLunes };
  return { porDia, elegido, ...semana, abierta, setAbierta, elegir, verDia, tocar, rango };
}

export function SelectorRutina(props: Props) {
  const c = useCalendario(props);
  const mes = mesDeSemana(c.lunes);
  const semanaDeHoy = lunesDe(hoy());

  return (
    <nav className={styles.selector} aria-label="Elegir sesión">
      <Cabeza
        mes={mes}
        lejosDeHoy={c.lunes !== semanaDeHoy}
        alAbrir={c.setAbierta}
        alIrAHoy={() => {
          c.setLunes(semanaDeHoy);
        }}
      />
      <Semanas
        semanas={c.semanas}
        porDia={c.porDia}
        elegido={c.elegido}
        indice={Math.max(0, c.semanas.indexOf(c.lunes))}
        alDeslizar={(i) => {
          c.setLunes(c.semanas[i] ?? c.lunes);
        }}
        alTocar={c.tocar}
      />
      {props.workouts.length > 0 && <Leyenda />}
      <HojaAbierta {...props} calendario={c} mes={mes} />
    </nav>
  );
}

function Cabeza(props: {
  mes: string;
  lejosDeHoy: boolean;
  alAbrir: (abierta: Abierta) => void;
  alIrAHoy: () => void;
}) {
  return (
    <div className={styles.cabeza}>
      <button
        className={styles.mes}
        onClick={() => {
          props.alAbrir({ hoja: 'mes' });
        }}
      >
        <span className={styles.nombreMes}>{MESES_LARGOS[Number(props.mes.slice(5)) - 1]}</span>{' '}
        <span className={styles.anio}>{props.mes.slice(0, 4)}</span>
        <Icono nombre="abajo" />
      </button>
      {props.lejosDeHoy && (
        <button className={styles.hoy} onClick={props.alIrAHoy}>
          Hoy
        </button>
      )}
    </div>
  );
}

function HojaAbierta(props: Props & { calendario: ReturnType<typeof useCalendario>; mes: string }) {
  const c = props.calendario;
  const cerrar = () => {
    c.setAbierta(null);
  };
  if (c.abierta?.hoja === 'mes') {
    return (
      <HojaMes
        inicial={props.mes}
        {...c.rango}
        porDia={c.porDia}
        elegido={c.elegido}
        alTocar={c.tocar}
        alCerrar={cerrar}
      />
    );
  }
  if (c.abierta?.hoja === 'dia') {
    const { dia } = c.abierta;
    return (
      <HojaDia
        fecha={dia}
        delDia={c.porDia.get(dia) ?? DIA_LIBRE}
        actualId={props.diaAparte ? null : props.actualId}
        viendoCrossfit={props.diaAparte === dia}
        alElegir={c.elegir}
        alVerCrossfit={() => {
          c.verDia(dia);
        }}
        alCerrar={cerrar}
      />
    );
  }
  return null;
}
