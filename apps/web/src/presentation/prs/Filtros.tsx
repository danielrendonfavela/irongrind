import { useState } from 'react';
import { Hoja } from '../calendario/Hoja';
import { Icono } from '../calendario/Icono';
import { clases } from '../ui/clases';
import ui from '../ui/controles.module.css';
import styles from './Filtros.module.css';
import propios from './Prs.module.css';

/** El primero es el que no filtra nada. */
export type Opcion = readonly [valor: string, texto: string];

interface Props {
  etiqueta: string;
  ayuda: string;
  busqueda: string;
  alBuscar: (busqueda: string) => void;
  opciones: readonly [Opcion, ...Opcion[]];
  filtro: string;
  alFiltrar: (filtro: string) => void;
}

/** El buscador y, a su lado, el botón que abre los filtros desde abajo. */
export function Filtros(props: Props) {
  const [abierto, setAbierto] = useState(false);
  const [[sinFiltro]] = props.opciones;
  const puesto = props.opciones.find(([valor]) => valor === props.filtro && valor !== sinFiltro);
  return (
    <>
      <div className={styles.barra}>
        <input
          type="search"
          className={propios.buscar}
          aria-label={props.etiqueta}
          placeholder={props.ayuda}
          autoComplete="off"
          value={props.busqueda}
          onChange={(e) => {
            props.alBuscar(e.target.value);
          }}
        />
        <button
          type="button"
          className={clases(styles.boton, puesto && styles.activo)}
          aria-label="Filtros"
          onClick={() => {
            setAbierto(true);
          }}
        >
          <Icono nombre="filtros" />
        </button>
      </div>
      {puesto && (
        <Puesto
          texto={puesto[1]}
          alQuitar={() => {
            props.alFiltrar(sinFiltro);
          }}
        />
      )}
      {abierto && (
        <Menu
          {...props}
          alCerrar={() => {
            setAbierto(false);
          }}
        />
      )}
    </>
  );
}

/** El filtro en uso, a la vista y fácil de quitar. */
function Puesto({ texto, alQuitar }: { texto: string; alQuitar: () => void }) {
  return (
    <button
      type="button"
      className={styles.puesto}
      aria-label={`Quitar filtro ${texto}`}
      onClick={alQuitar}
    >
      {texto} ×
    </button>
  );
}

function Menu(props: Props & { alCerrar: () => void }) {
  return (
    <Hoja etiqueta="Filtros" alCerrar={props.alCerrar}>
      <h2 className={ui.titulo2}>Mostrar</h2>
      <div className={styles.opciones}>
        {props.opciones.map(([valor, texto]) => (
          <button
            key={valor}
            type="button"
            className={styles.opcion}
            aria-pressed={valor === props.filtro}
            onClick={() => {
              props.alFiltrar(valor);
              props.alCerrar();
            }}
          >
            {texto}
            {valor === props.filtro && <Icono nombre="palomita" />}
          </button>
        ))}
      </div>
    </Hoja>
  );
}
