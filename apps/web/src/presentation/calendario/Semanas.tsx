import { useEffect, useEffectEvent, useLayoutEffect, useRef } from 'react';
import { hoy } from '../formato';
import { clases } from '../ui/clases';
import { DIA_LIBRE, estadoDelDia, etiquetaDelDia, type DelDia } from './dias';
import { diasDeSemana } from './fechas';
import { Marcas } from './Marcas';
import styles from './Semanas.module.css';

const LETRAS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

interface Props {
  semanas: string[];
  porDia: Map<string, DelDia>;
  elegido: string;
  /** La semana a la vista; cambiarla desplaza la tira. */
  indice: number;
  alDeslizar: (indice: number) => void;
  alTocar: (dia: string) => void;
}

function useTira(indice: number, primera: string | undefined) {
  const tira = useRef<HTMLDivElement>(null);
  // La semana con la que empezaba la tira; indefinida antes de montarse.
  const empezabaEn = useRef<string>(undefined);
  useLayoutEffect(() => {
    const nodo = tira.current;
    if (!nodo) return;
    const destino = indice * nodo.clientWidth;
    // Si llegaron semanas más viejas, la misma posición ya es otra semana. Hay que saltar de
    // golpe: animado, los avisos de scroll del camino cambiarían la semana elegida.
    const igual = empezabaEn.current === primera;
    // Si ya está ahí (lo trajo el dedo), no se le pelea el desplazamiento.
    if (Math.abs(nodo.scrollLeft - destino) > nodo.clientWidth / 2) {
      nodo.scrollTo({ left: destino, behavior: igual ? 'smooth' : 'instant' });
    }
    empezabaEn.current = primera;
  }, [indice, primera]);

  // Oculta en otra pestaña la tira mide cero y Safari puede olvidar dónde iba.
  const reacomodar = useEffectEvent(() => {
    const nodo = tira.current;
    if (nodo?.clientWidth) nodo.scrollTo({ left: indice * nodo.clientWidth, behavior: 'instant' });
  });
  useEffect(() => {
    const observador = new ResizeObserver(() => {
      reacomodar();
    });
    if (tira.current) observador.observe(tira.current);
    return () => {
      observador.disconnect();
    };
  }, []);
  return tira;
}

export function Semanas({ semanas, indice, alDeslizar, ...dias }: Props) {
  const tira = useTira(indice, semanas[0]);

  return (
    <div>
      <div className={styles.semana} aria-hidden="true">
        {LETRAS.map((letra, i) => (
          <span key={i} className={styles.letra}>
            {letra}
          </span>
        ))}
      </div>
      <div
        ref={tira}
        className={styles.tira}
        onScroll={(e) => {
          const { scrollLeft, clientWidth } = e.currentTarget;
          // Solo al quedar sobre una semana: a medio camino no cambia el mes de arriba.
          const posicion = scrollLeft / clientWidth;
          if (Math.abs(posicion - Math.round(posicion)) < 0.02) alDeslizar(Math.round(posicion));
        }}
      >
        {semanas.map((lunes) => (
          <div key={lunes} className={clases(styles.semana, styles.pagina)}>
            {diasDeSemana(lunes).map((dia) => (
              <Dia key={dia} dia={dia} {...dias} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function Dia({ dia, porDia, elegido, alTocar }: { dia: string } & Omit<Props, Tira>) {
  const delDia = porDia.get(dia) ?? DIA_LIBRE;
  const estado = estadoDelDia(delDia);
  const esHoy = dia === hoy();
  return (
    <button
      className={clases(styles.dia, styles[estado])}
      aria-current={esHoy ? 'date' : undefined}
      data-elegido={dia === elegido || undefined}
      aria-label={etiquetaDelDia(dia, delDia)}
      onClick={() => {
        alTocar(dia);
      }}
    >
      <span className={styles.numero}>{Number(dia.slice(8))}</span>
      <Marcas {...delDia} cumplidoHoy={esHoy && estado === 'hecho'} />
    </button>
  );
}

type Tira = 'semanas' | 'indice' | 'alDeslizar';
