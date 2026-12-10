import { useEffect, useRef } from 'react';
import styles from './Dial.module.css';

const dos = (n: number) => String(n).padStart(2, '0');

/** Tiempo en horas, minutos y segundos, como el temporizador del iPhone. */
export function Dial(props: {
  etiqueta: string;
  segundos: number;
  /** Para tiempos cortos, como un descanso: solo minutos y segundos. */
  sinHoras?: boolean;
  alCambiar: (segundos: number) => void;
}) {
  const partes = [
    { nombre: 'horas', cuantas: 24, valor: Math.floor(props.segundos / 3600), peso: 3600 },
    { nombre: 'min', cuantas: 60, valor: Math.floor((props.segundos % 3600) / 60), peso: 60 },
    { nombre: 'seg', cuantas: 60, valor: props.segundos % 60, peso: 1 },
  ].slice(props.sinHoras ? 1 : 0);
  return (
    <div className={styles.dial} role="group" aria-label={props.etiqueta}>
      {partes.map((parte) => (
        <div key={parte.nombre} className={styles.columna}>
          <Rueda
            nombre={parte.nombre}
            cuantas={parte.cuantas}
            valor={parte.valor}
            alCambiar={(valor) => {
              props.alCambiar(props.segundos + (valor - parte.valor) * parte.peso);
            }}
          />
          <span className={styles.nombre}>{parte.nombre}</span>
        </div>
      ))}
    </div>
  );
}

/** El alto de cada número sale de la propia rueda, que muestra tres. */
const altoDeNumero = (rueda: HTMLElement) => rueda.clientHeight / 3;

/** Lleva la rueda al número elegido cuando no fue el dedo quien la movió. */
function useRueda(valor: number) {
  const rueda = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const nodo = rueda.current;
    if (!nodo) return;
    const acomodar = () => {
      const alto = altoDeNumero(nodo);
      // Si ya está ahí (lo trajo el dedo), no se le pelea el desplazamiento.
      if (alto && Math.round(nodo.scrollTop / alto) !== valor) nodo.scrollTop = valor * alto;
    };
    acomodar();
    // Oculta en otra pestaña mide cero y puede olvidar dónde iba.
    const observador = new ResizeObserver(acomodar);
    observador.observe(nodo);
    return () => {
      observador.disconnect();
    };
  }, [valor]);
  return rueda;
}

function Rueda(props: {
  nombre: string;
  cuantas: number;
  valor: number;
  alCambiar: (valor: number) => void;
}) {
  const rueda = useRueda(props.valor);
  return (
    <div
      ref={rueda}
      className={styles.rueda}
      onScroll={(e) => {
        const alto = altoDeNumero(e.currentTarget);
        if (!alto) return;
        const posicion = e.currentTarget.scrollTop / alto;
        // Solo al quedar sobre un número: a medio camino no cambia el tiempo.
        if (Math.abs(posicion - Math.round(posicion)) > 0.05) return;
        if (Math.round(posicion) !== props.valor) props.alCambiar(Math.round(posicion));
      }}
    >
      {Array.from({ length: props.cuantas }, (_, n) => (
        <button
          key={n}
          type="button"
          className={styles.numero}
          aria-label={`${String(n)} ${props.nombre}`}
          aria-pressed={n === props.valor}
          onClick={() => {
            props.alCambiar(n);
          }}
        >
          {dos(n)}
        </button>
      ))}
    </div>
  );
}
