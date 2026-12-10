import type { Sesion } from '@irongrind/core';
import { useState } from 'react';
import { hoy } from '../formato';
import { rutinasPorDia } from './dias';
import { lunesDe, MESES_LARGOS, mesDe, mesDeSemana, semanasEntre } from './fechas';
import { HojaDia } from './HojaDia';
import { HojaMes } from './HojaMes';
import { Icono } from './Icono';
import styles from './SelectorRutina.module.css';
import { Semanas } from './Semanas';

interface Props {
  sesiones: Sesion[];
  actualId: string;
  /** El día sin rutina que se está viendo, si hay uno. */
  diaVacio: string | null;
  alElegir: (id: string) => void;
  alElegirDiaVacio: (dia: string) => void;
}

type Abierta = { hoja: 'mes' } | { hoja: 'dia'; dia: string } | null;

/** La semana a la vista y lo que se abre desde ella. */
function useCalendario({ sesiones, actualId, diaVacio, alElegir, alElegirDiaVacio }: Props) {
  const porDia = rutinasPorDia(sesiones);
  const actual = sesiones.find((s) => s.id === actualId);
  const elegido = diaVacio ?? actual?.plan.fecha ?? hoy();
  // Hoy siempre está dentro, aunque no haya rutina: desde ahí se mide dónde va uno.
  const dias = [...porDia.keys(), hoy()].sort();
  const semanas = semanasEntre(dias);
  const [lunes, setLunes] = useState(() => lunesDe(elegido));
  const [abierta, setAbierta] = useState<Abierta>(null);

  function elegir(id: string) {
    setAbierta(null);
    alElegir(id);
    window.scrollTo(0, 0);
  }

  function tocar(dia: string) {
    const [primera, otra] = porDia.get(dia) ?? [];
    setLunes(lunesDe(dia));
    if (otra) setAbierta({ hoja: 'dia', dia });
    else if (primera) elegir(primera.id);
    else {
      setAbierta(null);
      alElegirDiaVacio(dia);
    }
  }

  const rango = { primero: mesDe(dias[0] ?? elegido), ultimo: mesDe(dias.at(-1) ?? elegido) };
  return { porDia, elegido, semanas, lunes, setLunes, abierta, setAbierta, elegir, tocar, rango };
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
    return (
      <HojaDia
        rutinas={c.porDia.get(c.abierta.dia) ?? []}
        actualId={props.actualId}
        alElegir={c.elegir}
        alCerrar={cerrar}
      />
    );
  }
  return null;
}
