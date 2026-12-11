import {
  claveEjercicio,
  grupoDe,
  maximoDe,
  progreso,
  ultimoRecord,
  type Grupo,
  type Lift,
  type Maximo,
  type Preferencias,
} from '@irongrind/core';
import { fechaCorta, haceDias } from '../formato';
import ui from '../ui/controles.module.css';
import { Chispa } from './Chispa';
import { Estrella } from './Estrella';
import { Filtros, type Opcion } from './Filtros';
import styles from './Lifts.module.css';
import propios from './Prs.module.css';
import { useFavoritos, type Favoritos } from './useFavoritos';

const GRUPOS: [Grupo, string][] = [
  ['olimpicos', 'Olímpicos'],
  ['sentadillas', 'Sentadillas'],
  ['press', 'Press'],
  ['jalones', 'Jalones'],
  ['otros', 'Otros'],
];

const OPCIONES: [Opcion, ...Opcion[]] = [['todos', 'Todos'], ['favoritos', 'Favoritos'], ...GRUPOS];

/** Un récord más viejo que esto ya no es noticia. */
const DIAS_RECIENTE = 30;

interface Props {
  lifts: Lift[];
  preferencias: Preferencias;
  busqueda: string;
  alBuscar: (busqueda: string) => void;
  filtro: string;
  alFiltrar: (filtro: string) => void;
  alAbrir: (clave: string) => void;
}

export function ListaLifts(props: Props) {
  const favoritos = useFavoritos(props.preferencias, 'lifts');
  if (props.lifts.length === 0) {
    return (
      <p className={ui.tenue}>
        Aquí van tus récords. Aparecen cuando marques una serie con peso, anotes un workout o
        agregues un PR.
      </p>
    );
  }
  const sinFiltrar = props.filtro === 'todos' && !props.busqueda;
  return (
    <>
      <Filtros
        etiqueta="Buscar levantamiento"
        ayuda="Buscar levantamiento"
        opciones={OPCIONES}
        {...props}
      />
      {sinFiltrar && <UltimoPR lifts={props.lifts} alAbrir={props.alAbrir} />}
      <Encontrados {...props} favoritos={favoritos} />
    </>
  );
}

/** Cada palabra escrita tiene que estar en el nombre, en cualquier orden. */
function filtrar({ lifts, busqueda, filtro }: Props, favoritos: Favoritos): Lift[] {
  const palabras = claveEjercicio(busqueda).split(' ');
  return lifts.filter((l) => {
    if (!palabras.every((p) => l.clave.includes(p))) return false;
    if (filtro === 'todos') return true;
    return filtro === 'favoritos' ? favoritos.tiene(l.clave) : grupoDe(l.nombre) === filtro;
  });
}

function Encontrados(props: Props & { favoritos: Favoritos }) {
  const encontrados = filtrar(props, props.favoritos);
  if (encontrados.length === 0) {
    const sinFavoritos = props.filtro === 'favoritos' && !props.busqueda;
    return (
      <p className={ui.tenue} role="status">
        {sinFavoritos
          ? 'Toca la estrella de un levantamiento para tenerlo aquí.'
          : 'Ningún levantamiento con eso.'}
      </p>
    );
  }
  if (props.filtro !== 'todos') return <Renglones {...props} lifts={encontrados} />;
  return GRUPOS.map(([grupo, titulo]) => {
    const suyos = encontrados.filter((l) => grupoDe(l.nombre) === grupo);
    if (suyos.length === 0) return null;
    return (
      <section key={grupo} className={styles.grupo}>
        <h2 className={ui.eyebrow}>{titulo}</h2>
        <Renglones {...props} lifts={suyos} />
      </section>
    );
  });
}

function Renglones(props: Props & { favoritos: Favoritos }) {
  return (
    <ul className={propios.lista}>
      {props.lifts.map((lift) => (
        <li key={lift.clave} className={styles.fila}>
          <Estrella favoritos={props.favoritos} clave={lift.clave} nombre={lift.nombre} />
          <Renglon
            lift={lift}
            alTocar={() => {
              props.alAbrir(lift.clave);
            }}
          />
        </li>
      ))}
    </ul>
  );
}

/** "Estimado" o "1RM probado", y si el peso es de cada mancuerna. */
function tipoDe({ probado }: Maximo, { porMano }: Lift): string {
  return `${probado ? '1RM probado' : 'Estimado'}${porMano ? ' · por mano' : ''}`;
}

function Renglon({ lift, alTocar }: { lift: Lift; alTocar: () => void }) {
  const maximo = maximoDe(lift.marcas);
  const detalle = maximo ? tipoDe(maximo, lift) : 'Solo series de más de 10 reps';
  return (
    <button className={propios.renglon} onClick={alTocar}>
      <span className={propios.nombre}>
        <b>{lift.nombre}</b>
        <span className={ui.tenue}>{detalle}</span>
      </span>
      <Chispa valores={progreso(lift.marcas).map((p) => p.valor)} />
      <span className={propios.maximo}>{maximo ? `${String(maximo.valor)} lb` : '—'}</span>
    </button>
  );
}

function UltimoPR({ lifts, alAbrir }: Pick<Props, 'lifts' | 'alAbrir'>) {
  const record = ultimoRecord(lifts, haceDias(DIAS_RECIENTE));
  if (!record) return null;
  const { lift, maximo, mejora } = record;
  return (
    <button
      className={styles.record}
      onClick={() => {
        alAbrir(lift.clave);
      }}
    >
      <span className={styles.cuando}>
        Último PR · {fechaCorta(maximo.fecha)} · +{mejora} lb
      </span>
      <span className={styles.cual}>
        <span className={propios.nombre}>
          <b>{lift.nombre}</b>
          <span className={ui.tenue}>{tipoDe(maximo, lift)}</span>
        </span>
        <span className={styles.peso}>{maximo.valor} lb</span>
      </span>
      <Chispa grande valores={progreso(lift.marcas).map((p) => p.valor)} />
    </button>
  );
}
