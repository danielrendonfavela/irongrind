import { useState } from 'react';
import { clases } from '../../ui/clases';
import ui from '../../ui/controles.module.css';
import styles from './Anotar.module.css';

interface PropsTexto {
  etiqueta: string;
  valor: string;
  ayuda?: string;
  teclado?: 'text' | 'decimal' | 'numeric';
  /** La etiqueta solo la oye el lector de pantalla. */
  sinEtiqueta?: boolean;
  alCambiar: (valor: string) => void;
}

/** Mientras se edita muestra lo tecleado tal cual, para no reescribir "21-" a "21". */
export function Campo(props: PropsTexto) {
  const [borrador, setBorrador] = useState<string | null>(null);
  return (
    <label className={styles.campo}>
      <span className={props.sinEtiqueta ? ui.soloLector : ui.eyebrow}>{props.etiqueta}</span>
      <input
        value={borrador ?? props.valor}
        placeholder={props.ayuda}
        inputMode={props.teclado ?? 'text'}
        autoComplete="off"
        onChange={(e) => {
          setBorrador(e.target.value);
          props.alCambiar(e.target.value);
        }}
        onBlur={() => {
          setBorrador(null);
        }}
      />
    </label>
  );
}

/** Un número positivo, o nada. `factor` convierte lo escrito: minutos a segundos. */
export function CampoCantidad(props: {
  etiqueta: string;
  valor: number | undefined;
  factor?: number;
  /** Para las reps extra, donde cero sí dice algo. */
  admiteCero?: boolean;
  /** Para los pesos: 102.5 no se redondea. */
  decimales?: boolean;
  alCambiar: (valor: number | undefined) => void;
}) {
  const factor = props.factor ?? 1;
  return (
    <Campo
      etiqueta={props.etiqueta}
      teclado={factor === 1 && !props.decimales ? 'numeric' : 'decimal'}
      valor={props.valor === undefined ? '' : String(props.valor / factor)}
      alCambiar={(texto) => {
        const escrito = Number(texto.replace(',', '.')) * factor;
        const n = props.decimales ? escrito : Math.round(escrito);
        const sirve = texto.trim() !== '' && (n > 0 || (n === 0 && props.admiteCero));
        props.alCambiar(sirve ? n : undefined);
      }}
    />
  );
}

/** Opciones a la vista, de las que se elige una. */
export function Opciones<T extends string>(props: {
  etiqueta: string;
  opciones: readonly (readonly [T, string])[];
  elegida: T;
  alElegir: (valor: T) => void;
}) {
  return (
    <div className={styles.opciones} role="group" aria-label={props.etiqueta}>
      {props.opciones.map(([valor, texto]) => (
        <button
          key={valor}
          type="button"
          className={clases(ui.chip)}
          aria-pressed={valor === props.elegida}
          onClick={() => {
            props.alElegir(valor);
          }}
        >
          {texto}
        </button>
      ))}
    </div>
  );
}
