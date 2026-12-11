import type { Bloque } from '@irongrind/core';
import styles from './Anotar.module.css';
import { con, leerLista } from './borrador';
import { Campo, CampoCantidad } from './Campos';

interface Props {
  bloque: Bloque;
  alCambiar: (bloque: Bloque) => void;
}

type CampoNumerico = 'timeCapSeg' | 'duracionSeg' | 'cadaSeg' | 'trabajoSeg' | 'descansoSeg';

function Numero(props: Props & { campo: CampoNumerico; etiqueta: string; factor?: number }) {
  return (
    <CampoCantidad
      etiqueta={props.etiqueta}
      factor={props.factor ?? 1}
      valor={props.bloque[props.campo]}
      alCambiar={(valor) => {
        props.alCambiar(con(props.bloque, props.campo, valor));
      }}
    />
  );
}

function Veces(props: Props & { etiqueta: string }) {
  return (
    <CampoCantidad
      etiqueta={props.etiqueta}
      valor={props.bloque.rondas}
      alCambiar={(rondas) => {
        props.alCambiar(con(props.bloque, 'rondas', rondas));
      }}
    />
  );
}

/** "5" son cinco rondas; "21-15-9" son tres rondas con esas reps. */
function Rondas({ bloque, alCambiar }: Props) {
  return (
    <Campo
      etiqueta="Rondas"
      ayuda="5 o 21-15-9"
      valor={bloque.esquema?.join('-') ?? String(bloque.rondas ?? '')}
      alCambiar={(texto) => {
        const lista = leerLista(texto)?.map(Math.round);
        const varias = lista && lista.length > 1 ? lista : undefined;
        const sinEsquema = con(bloque, 'esquema', varias);
        alCambiar(con(sinEsquema, 'rondas', varias ? undefined : lista?.[0]));
      }}
    />
  );
}

const MINUTOS = 60;

/** Cada formato pide sus propios datos. */
const AJUSTES: Record<Bloque['formato'], (props: Props) => React.ReactNode> = {
  for_time: (p) => (
    <>
      <Numero {...p} campo="timeCapSeg" etiqueta="Time cap (min)" factor={MINUTOS} />
      <Rondas {...p} />
      <Numero {...p} campo="descansoSeg" etiqueta="Rest entre rondas (min)" factor={MINUTOS} />
    </>
  ),
  amrap: (p) => <Numero {...p} campo="duracionSeg" etiqueta="Duración (min)" factor={MINUTOS} />,
  emom: (p) => (
    <>
      <Numero {...p} campo="cadaSeg" etiqueta="Cada (min)" factor={MINUTOS} />
      <Numero {...p} campo="duracionSeg" etiqueta="Duración (min)" factor={MINUTOS} />
    </>
  ),
  tabata: (p) => (
    <>
      <Numero {...p} campo="trabajoSeg" etiqueta="Trabajo (seg)" />
      <Numero {...p} campo="descansoSeg" etiqueta="Descanso (seg)" />
      <Veces {...p} etiqueta="Rondas" />
    </>
  ),
  intervalos: (p) => (
    <>
      <Veces {...p} etiqueta="Sets" />
      <Numero {...p} campo="descansoSeg" etiqueta="Rest entre sets (min)" factor={MINUTOS} />
      <Numero {...p} campo="timeCapSeg" etiqueta="Time cap por set (min)" factor={MINUTOS} />
    </>
  ),
  fuerza: (p) => <Veces {...p} etiqueta="Series" />,
  otro: ({ bloque, alCambiar }) => (
    <Campo
      etiqueta="¿Cómo era?"
      ayuda="Describe el formato"
      valor={bloque.descripcion ?? ''}
      alCambiar={(texto) => {
        alCambiar(con(bloque, 'descripcion', texto));
      }}
    />
  ),
};

export function AjustesBloque(props: Props) {
  return <div className={styles.dos}>{AJUSTES[props.bloque.formato](props)}</div>;
}
