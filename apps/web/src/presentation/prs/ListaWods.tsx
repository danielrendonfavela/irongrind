import { fueEscalado, type Wod } from '@irongrind/core';
import { Icono } from '../calendario/Icono';
import crossfit from '../crossfit/Crossfit.module.css';
import { fechaCorta } from '../formato';
import { clases } from '../ui/clases';
import ui from '../ui/controles.module.css';
import { ContenidoWod } from './ContenidoWod';
import propios from './Prs.module.css';
import styles from './Wods.module.css';
import { buscarWods, marcaDe, tituloWod } from './wodTextos';

export function ListaWods(props: {
  wods: Wod[];
  busqueda: string;
  alBuscar: (busqueda: string) => void;
  alAbrir: (clave: string) => void;
}) {
  if (props.wods.length === 0) {
    return (
      <p className={ui.tenue}>Aquí van tus WODs. Aparecen cuando anotes un workout de CrossFit.</p>
    );
  }
  const encontrados = buscarWods(props.wods, props.busqueda);
  return (
    <>
      <input
        type="search"
        className={propios.buscar}
        aria-label="Buscar WOD por nombre o ejercicio"
        placeholder="Buscar por nombre o ejercicio"
        autoComplete="off"
        value={props.busqueda}
        onChange={(e) => {
          props.alBuscar(e.target.value);
        }}
      />
      {encontrados.length === 0 && (
        <p className={ui.tenue} role="status">
          Ningún WOD con eso.
        </p>
      )}
      <ul className={styles.wods}>
        {encontrados.map((wod) => (
          <li key={wod.clave}>
            <Tarjeta
              wod={wod}
              alTocar={() => {
                props.alAbrir(wod.clave);
              }}
            />
          </li>
        ))}
      </ul>
    </>
  );
}

function Tarjeta({ wod, alTocar }: { wod: Wod; alTocar: () => void }) {
  const [ultimo] = wod.intentos;
  return (
    <button className={clases(ui.tarjeta, styles.wod)} onClick={alTocar}>
      <span className={styles.cabeza}>
        <b>{tituloWod(wod)}</b>
        <Icono nombre="derecha" />
      </span>
      <ContenidoWod bloque={ultimo.bloque} />
      <span className={styles.pie}>
        <b>{marcaDe(ultimo.bloque)}</b>
        <span className={ui.tenue}>{fechaCorta(ultimo.sesion.fecha)}</span>
        {fueEscalado(ultimo.bloque) && (
          <span className={clases(crossfit.etiqueta, crossfit.escalado, styles.alFinal)}>
            Escalado
          </span>
        )}
      </span>
    </button>
  );
}
