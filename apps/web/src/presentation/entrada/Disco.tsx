import { clases } from '../ui/clases';
import styles from './Entrada.module.css';

/** El canto se arma apilando círculos corridos hacia abajo, sin degradados ni sombras. */
function Canto({ radio, grosor }: { radio: number; grosor: number }) {
  return Array.from({ length: grosor / 2 }, (_, i) => {
    const corrido = grosor - i * 2;
    return (
      <circle
        key={corrido}
        className={styles.canto}
        cx={280 - corrido * 0.7}
        cy={280 + corrido}
        r={radio}
      />
    );
  });
}

const ANILLOS = [
  { palabra: 'ENTRENO', radio: 243, giro: styles.entreno },
  { palabra: 'COMIDA', radio: 179, giro: styles.comida },
  { palabra: 'CUERPO', radio: 115, giro: styles.cuerpo },
];

function Palabras() {
  return ANILLOS.map(({ palabra, radio, giro }) => {
    const arco = `disco-${palabra}`;
    const texto = (
      <textPath href={`#${arco}`} startOffset="52%" textAnchor="middle">
        {palabra}
      </textPath>
    );
    return (
      <g key={palabra} className={clases(styles.anillo, giro)}>
        <path
          id={arco}
          fill="none"
          d={`M ${String(280 - radio)} 280 A ${String(radio)} ${String(radio)} 0 0 0 280 ${String(280 + radio)}`}
        />
        <text className={styles.hundido} x="-2" y="3">
          {texto}
        </text>
        <text className={styles.letra}>{texto}</text>
      </g>
    );
  });
}

/** Un disco de pesas con un anillo para cada cosa que se anota. */
export function Disco() {
  return (
    <svg viewBox="0 0 560 560" role="img" aria-label="Entreno, comida y cuerpo">
      <circle className={styles.sombra} cx="250" cy="326" r="268" />
      <Canto radio={262} grosor={22} />
      <circle className={styles.cara} cx="280" cy="280" r="262" />
      <circle className={styles.filo} cx="278" cy="283" r="256" />
      {/* Cada surco es una línea oscura con un filo de luz al lado. */}
      {[199, 135, 71].map((radio) => (
        <g key={radio}>
          <circle className={styles.surco} cx="280" cy="280" r={radio} />
          <circle className={styles.brillo} cx="277" cy="284" r={radio} />
        </g>
      ))}
      <Palabras />
      <Canto radio={48} grosor={16} />
      <circle className={styles.cara} cx="280" cy="280" r="48" />
      <circle className={styles.filo} cx="279" cy="282" r="44" />
      <circle className={styles.hueco} cx="280" cy="280" r="26" />
    </svg>
  );
}
