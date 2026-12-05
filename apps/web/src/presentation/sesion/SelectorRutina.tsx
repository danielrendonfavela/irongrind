import type { Sesion } from '@irongrind/core';
import { useRef } from 'react';
import { fechaCorta, fechaLarga, hoy } from '../formato';
import { clases } from '../ui/clases';
import ui from '../ui/controles.module.css';
import styles from './SelectorRutina.module.css';
import { ventanaDeFechas } from './ventanaDeFechas';

/** Los cuadros que caben junto a "Todas" en un iPhone. */
const CABEN = 4;

interface Props {
  sesiones: Sesion[];
  actualId: string;
  alElegir: (id: string) => void;
  alImportar: () => void;
  alSalir: () => void;
}

export function SelectorRutina(props: Props) {
  const { sesiones, actualId } = props;
  const hoja = useRef<HTMLDialogElement>(null);

  function elegir(id: string) {
    hoja.current?.close();
    props.alElegir(id);
    window.scrollTo(0, 0);
  }

  return (
    <nav className={styles.tira} aria-label="Elegir sesión">
      {ventanaDeFechas(sesiones, actualId, CABEN).map((s) => (
        <Dia key={s.id} sesion={s} actual={s.id === actualId} alElegir={elegir} />
      ))}
      <button className={styles.dia} onClick={() => hoja.current?.showModal()}>
        <span className={styles.mes}>Todas</span>
        <Icono trazo="M6 9l6 6 6-6" />
      </button>
      <Hoja {...props} referencia={hoja} alElegir={elegir} />
    </nav>
  );
}

function Dia(props: { sesion: Sesion; actual: boolean; alElegir: (id: string) => void }) {
  const { id, plan, registro } = props.sesion;
  const [numero, mes] = fechaCorta(plan.fecha).split(' ');
  const completada = Boolean(registro.fin);
  return (
    <button
      className={styles.dia}
      aria-current={props.actual}
      aria-label={`${fechaLarga(plan.fecha)} · ${plan.titulo}${completada ? ' (completada)' : ''}`}
      onClick={() => {
        props.alElegir(id);
      }}
    >
      <span className={styles.mes}>{plan.fecha === hoy() ? 'Hoy' : mes}</span>
      <span className={styles.numero}>{numero}</span>
      <span className={styles.marca}>{completada && <Icono trazo="M5 12.5l4.5 4.5L19 7.5" />}</span>
    </button>
  );
}

/** Todas las rutinas, y las acciones que no se usan entre series. */
function Hoja(props: Props & { referencia: React.RefObject<HTMLDialogElement | null> }) {
  const { referencia, actualId } = props;
  const recientes = [...props.sesiones].sort((a, b) => b.plan.fecha.localeCompare(a.plan.fecha));
  return (
    <dialog
      ref={referencia}
      className={styles.hoja}
      aria-label="Tus rutinas"
      // El contenido llena la hoja: un toque sobre el propio diálogo cayó en el fondo.
      onClick={(e) => {
        if (e.target === referencia.current) referencia.current.close();
      }}
    >
      <div className={styles.contenido}>
        <h2 className={ui.eyebrow}>Tus rutinas</h2>
        <ul className={styles.lista}>
          {recientes.map((s) => (
            <li key={s.id}>
              <Opcion sesion={s} actual={s.id === actualId} alElegir={props.alElegir} />
            </li>
          ))}
        </ul>
        <button
          className={ui.boton}
          onClick={() => {
            referencia.current?.close();
            props.alImportar();
          }}
        >
          Importar rutina
        </button>
        <button className={clases(ui.boton, ui.chico)} onClick={props.alSalir}>
          Salir de la cuenta
        </button>
      </div>
    </dialog>
  );
}

function Opcion(props: { sesion: Sesion; actual: boolean; alElegir: (id: string) => void }) {
  const { id, plan, registro } = props.sesion;
  return (
    <button
      className={styles.opcion}
      aria-current={props.actual}
      onClick={() => {
        props.alElegir(id);
      }}
    >
      <span className={styles.fecha}>{fechaLarga(plan.fecha)}</span>
      <span className={styles.nombre}>{plan.titulo}</span>
      <span className={styles.marca}>
        {registro.fin && (
          <>
            <Icono trazo="M5 12.5l4.5 4.5L19 7.5" />
            <span className={ui.soloLector}>completada</span>
          </>
        )}
      </span>
    </button>
  );
}

function Icono({ trazo }: { trazo: string }) {
  return (
    <svg className={ui.icono} viewBox="0 0 24 24" aria-hidden="true">
      <path d={trazo} />
    </svg>
  );
}
