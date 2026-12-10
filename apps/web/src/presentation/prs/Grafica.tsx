import { fechaCorta } from '../formato';
import { clases } from '../ui/clases';
import { escala, trazo } from './escala';
import styles from './Grafica.module.css';

/** Con más puntos que estos solo se dibuja el elegido, para no tapar la curva. */
const SIN_ENCIMARSE = 12;

interface Punto {
  fecha: string;
  valor: number;
}

interface Props {
  etiqueta: string;
  puntos: Punto[];
  elegido: number;
  alElegir: (indice: number) => void;
}

/** Curva de un número a lo largo del tiempo. Solo sabe de fechas y valores. */
export function Grafica(props: Props) {
  const { puntos, elegido } = props;
  const { guias, x, y, ancho } = escala(puntos.map((p) => p.valor));
  const linea = trazo(puntos.map((p, i) => [x(i), y(p.valor)]));
  return (
    <svg className={styles.grafica} viewBox="0 0 315 170" role="group" aria-label={props.etiqueta}>
      <Guias valores={guias} y={y} />
      <path
        className={styles.area}
        d={`${linea} L${String(x(puntos.length - 1))} 145 L${String(x(0))} 145 Z`}
      />
      <path className={styles.trazo} d={linea} />
      {puntos.map((p, i) =>
        puntos.length <= SIN_ENCIMARSE || i === elegido ? (
          <circle
            key={p.fecha}
            className={clases(styles.punto, i === elegido && styles.elegido)}
            cx={x(i)}
            cy={y(p.valor)}
            r={i === elegido ? 8 : 5}
          />
        ) : null,
      )}
      <Fechas puntos={puntos} elegido={elegido} x={x} />
      {puntos.map((p, i) => (
        <rect
          key={p.fecha}
          className={styles.zona}
          x={x(i) - ancho / 2}
          y={0}
          width={ancho}
          height={170}
          role="button"
          tabIndex={0}
          aria-label={`${fechaCorta(p.fecha)}: ${String(p.valor)}`}
          aria-pressed={i === elegido}
          onClick={() => {
            props.alElegir(i);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') props.alElegir(i);
          }}
        />
      ))}
    </svg>
  );
}

function Guias({ valores, y }: { valores: number[]; y: (valor: number) => number }) {
  return valores.map((valor) => (
    <g key={valor}>
      <path className={styles.guia} d={`M34 ${String(y(valor))}H315`} />
      <text x={0} y={y(valor) + 4}>
        {valor}
      </text>
    </g>
  ));
}

/** Con muchos puntos las fechas se enciman: solo la elegida y las de los extremos. */
function Fechas(props: { puntos: Punto[]; elegido: number; x: (i: number) => number }) {
  const { puntos, elegido, x } = props;
  const cabe = (i: number) =>
    puntos.length <= 5 ||
    i === elegido ||
    ((i === 0 || i === puntos.length - 1) && Math.abs(x(i) - x(elegido)) > 50);
  return puntos.map((p, i) =>
    cabe(i) ? (
      <text
        key={p.fecha}
        className={clases(i === elegido && styles.fechaElegida)}
        x={x(i)}
        y={164}
        textAnchor="middle"
      >
        {fechaCorta(p.fecha)}
      </text>
    ) : null,
  );
}
