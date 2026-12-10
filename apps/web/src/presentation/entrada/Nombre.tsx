import styles from './Entrada.module.css';

const RELIEVE = [8, 7, 6, 5, 4, 3, 2, 1];

/** El nombre en relieve: la misma palabra repetida, un punto más abajo cada vez. */
export function Nombre() {
  return (
    <h1 className={styles.nombre}>
      <svg viewBox="0 0 300 244" role="img" aria-label="IronGrind">
        <defs>
          <g id="nombre">
            <text x="0" y="112">
              Iron
            </text>
            <text x="0" y="226">
              Grind
            </text>
          </g>
        </defs>
        {RELIEVE.map((corrido) => (
          <use key={corrido} className={styles.relieve} href="#nombre" x={corrido} y={corrido} />
        ))}
        <use className={styles.frente} href="#nombre" />
      </svg>
    </h1>
  );
}
