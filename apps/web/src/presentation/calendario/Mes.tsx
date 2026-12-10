import { hoy } from '../formato';
import { clases } from '../ui/clases';
import { DIA_LIBRE, estadoDelDia, etiquetaDelDia, type DelDia } from './dias';
import { casillasDelMes, MESES_LARGOS, mesDe } from './fechas';
import styles from './HojaMes.module.css';
import { Marcas } from './Marcas';

const LETRAS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

interface Props {
  mes: string;
  porDia: Map<string, DelDia>;
  elegido: string;
  alTocar: (dia: string, origen: Element) => void;
}

export function Mes({ mes, porDia, elegido, alTocar }: Props) {
  return (
    <div className={styles.dias}>
      {LETRAS.map((letra, i) => (
        <span key={i} className={styles.letra} aria-hidden="true">
          {letra}
        </span>
      ))}
      {casillasDelMes(mes).map((dia, i) => {
        if (!dia) return <span key={i} />;
        const delDia = porDia.get(dia) ?? DIA_LIBRE;
        const estado = estadoDelDia(delDia);
        return (
          <button
            key={dia}
            className={clases(styles.dia, styles[estado])}
            aria-current={dia === hoy() ? 'date' : undefined}
            data-elegido={dia === elegido || undefined}
            aria-label={etiquetaDelDia(dia, delDia)}
            onClick={(e) => {
              alTocar(dia, e.currentTarget);
            }}
          >
            {Number(dia.slice(8))}
            {estado !== 'libre' && (
              <Marcas {...delDia} cumplidoHoy={dia === hoy() && estado === 'hecho'} />
            )}
          </button>
        );
      })}
    </div>
  );
}

export function Meses(props: {
  anio: string;
  actual: string;
  porDia: Map<string, DelDia>;
  alElegir: (mes: string) => void;
}) {
  const conRutinas = new Set([...props.porDia.keys()].map(mesDe));
  return (
    <div className={styles.meses}>
      {MESES_LARGOS.map((nombre, i) => {
        const mes = `${props.anio}-${String(i + 1).padStart(2, '0')}`;
        return (
          <button
            key={mes}
            className={styles.mes}
            disabled={!conRutinas.has(mes)}
            aria-current={mes === props.actual ? 'date' : undefined}
            aria-label={`${nombre} ${props.anio}`}
            onClick={() => {
              props.alElegir(mes);
            }}
          >
            {nombre.slice(0, 3)}
          </button>
        );
      })}
    </div>
  );
}
