import { clases } from '../ui/clases';
import ui from '../ui/controles.module.css';
import { elQueSeRepite, recortar, type Fila, type Parte } from './pizarra';
import styles from './ListaEjercicios.module.css';

/** Con menos renglones no hace falta contarlos para no perderse. */
const NUMERAR_DESDE = 5;

interface Props {
  partes: Parte[];
  /** Cuántos renglones mostrar; sin él, todos. */
  limite?: number;
}

/** Un renglón por ejercicio: un workout largo se ve completo de un vistazo. */
export function ListaEjercicios({ partes, limite }: Props) {
  const total = partes.reduce((suma, p) => suma + p.filas.length, 0);
  const visible = limite ? recortar(partes, limite) : { partes, faltan: 0 };
  const atenuado = elQueSeRepite(partes);
  // Cuántos renglones van antes de cada parte: la numeración sigue de una a otra.
  const antes = visible.partes.map((_, i) =>
    visible.partes.slice(0, i).reduce((suma, p) => suma + p.filas.length, 0),
  );
  return (
    <span className={styles.pizarra}>
      {visible.partes.map((parte, i) => (
        <span key={i} className={styles.parte}>
          {parte.titulo && <span className={ui.eyebrow}>{parte.titulo}</span>}
          {parte.filas.map((fila, j) => (
            <Renglon
              key={j}
              fila={fila}
              numero={total >= NUMERAR_DESDE ? (antes[i] ?? 0) + j + 1 : undefined}
              atenuado={fila.nombre !== undefined && fila.nombre === atenuado}
            />
          ))}
          {parte.rest && <span className={styles.rest}>{parte.rest}</span>}
        </span>
      ))}
      {visible.faltan > 0 && <span className={styles.rest}>{visible.faltan} más</span>}
    </span>
  );
}

function Renglon(props: { fila: Fila; numero: number | undefined; atenuado: boolean }) {
  const { fila, numero } = props;
  return (
    <span className={clases(styles.fila, props.atenuado && styles.atenuado)}>
      <span className={styles.numero}>{numero}</span>
      <b>{fila.cuanto}</b>
      <span>
        <span className={clases(fila.hecho && styles.tachado)}>{fila.que}</span>
        {fila.nota && <span className={styles.detalle}>{fila.nota}</span>}
        {fila.hecho && <span className={styles.hecho}>Hiciste: {fila.hecho.join(' + ')}</span>}
      </span>
    </span>
  );
}
