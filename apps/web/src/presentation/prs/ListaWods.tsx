import {
  fueEscalado,
  mejorMarca,
  repsTotales,
  type Bloque,
  type Preferencias,
  type Wod,
} from '@irongrind/core';
import crossfit from '../crossfit/Crossfit.module.css';
import { fechaCorta } from '../formato';
import { clases } from '../ui/clases';
import ui from '../ui/controles.module.css';
import { ContenidoWod } from './ContenidoWod';
import { Estrella } from './Estrella';
import { Filtros, type Opcion } from './Filtros';
import styles from './Wods.module.css';
import { useFavoritos, type Favoritos } from './useFavoritos';
import { buscarWods, marcaDe, textoDeMejora, tituloWod } from './wodTextos';

const FORMATOS: Opcion[] = [
  ['for_time', 'For time'],
  ['amrap', 'AMRAP'],
  ['emom', 'EMOM'],
  ['intervalos', 'Intervalos'],
  ['tabata', 'Tabata'],
  ['otro', 'Otro'],
];

/** Un WOD largo no debe llenar la pantalla en la lista; completo se ve al tocarlo. */
const RENGLONES = 5;

interface Props {
  wods: Wod[];
  preferencias: Preferencias;
  busqueda: string;
  alBuscar: (busqueda: string) => void;
  filtro: string;
  alFiltrar: (filtro: string) => void;
  alAbrir: (clave: string) => void;
}

export function ListaWods(props: Props) {
  const favoritos = useFavoritos(props.preferencias, 'wods');
  if (props.wods.length === 0) {
    return (
      <p className={ui.tenue}>Aquí van tus WODs. Aparecen cuando anotes un workout de CrossFit.</p>
    );
  }
  // Solo se ofrecen los formatos que se han hecho.
  const hechos = new Set<string>(props.wods.map((w) => w.intentos[0].bloque.formato));
  return (
    <>
      <Filtros
        etiqueta="Buscar WOD por nombre o ejercicio"
        ayuda="Nombre o ejercicio"
        opciones={[
          ['todos', 'Todos'],
          ['favoritos', 'Favoritos'],
          ...FORMATOS.filter(([formato]) => hechos.has(formato)),
        ]}
        {...props}
      />
      <Encontrados {...props} favoritos={favoritos} />
    </>
  );
}

function filtrar({ wods, busqueda, filtro }: Props, favoritos: Favoritos): Wod[] {
  return buscarWods(wods, busqueda).filter((wod) => {
    if (filtro === 'todos') return true;
    return filtro === 'favoritos'
      ? favoritos.tiene(wod.clave)
      : wod.intentos[0].bloque.formato === filtro;
  });
}

function Encontrados(props: Props & { favoritos: Favoritos }) {
  const encontrados = filtrar(props, props.favoritos);
  if (encontrados.length === 0) {
    const sinFavoritos = props.filtro === 'favoritos' && !props.busqueda;
    return (
      <p className={ui.tenue} role="status">
        {sinFavoritos ? 'Toca la estrella de un WOD para tenerlo aquí.' : 'Ningún WOD con eso.'}
      </p>
    );
  }
  return (
    <ul className={styles.wods}>
      {encontrados.map((wod) => (
        <li key={wod.clave} className={styles.item}>
          <Tarjeta
            wod={wod}
            alTocar={() => {
              props.alAbrir(wod.clave);
            }}
          />
          {/* Fuera del botón de la tarjeta: un botón no puede ir dentro de otro. */}
          <span className={styles.favorito}>
            <Estrella favoritos={props.favoritos} clave={wod.clave} nombre={tituloWod(wod)} />
          </span>
        </li>
      ))}
    </ul>
  );
}

function Tarjeta({ wod, alTocar }: { wod: Wod; alTocar: () => void }) {
  return (
    <button className={clases(ui.tarjeta, styles.wod)} onClick={alTocar}>
      <b className={styles.nombre}>{tituloWod(wod)}</b>
      <ContenidoWod bloque={wod.intentos[0].bloque} limite={RENGLONES} />
      <Pie wod={wod} />
    </button>
  );
}

function totalDeReps({ resultado }: Bloque): string {
  return `${String((resultado && repsTotales(resultado)) ?? 0)} reps`;
}

/** La mejor marca y, si superó a una anterior, por cuánto. Sin marca, cómo salió la última. */
function Pie({ wod }: { wod: Wod }) {
  const mejor = mejorMarca(wod);
  const { bloque, sesion } = mejor?.intento ?? wod.intentos[0];
  return (
    <span className={styles.pie}>
      {mejor && <span className={ui.tenue}>Tu mejor</span>}
      <b>{mejor?.tipo === 'reps' ? totalDeReps(bloque) : marcaDe(bloque)}</b>
      {mejor?.mejora ? (
        <span className={styles.mejora}>{textoDeMejora(mejor.mejora)}</span>
      ) : (
        <span className={ui.tenue}>{fechaCorta(sesion.fecha)}</span>
      )}
      {fueEscalado(bloque) && (
        <span className={clases(crossfit.etiqueta, crossfit.escalado, styles.alFinal)}>
          Escalado
        </span>
      )}
    </span>
  );
}
