import type { Formato, Resultado } from '@irongrind/core';
import ui from '../../ui/controles.module.css';
import styles from './Anotar.module.css';
import { con } from './borrador';
import { Campo, CampoCantidad } from './Campos';
import { Dial } from './Dial';

interface Props {
  resultado: Resultado;
  alCambiar: (resultado: Resultado) => void;
}

function Texto(props: Props & { campo: 'texto' | 'llegoHasta'; etiqueta: string; ayuda: string }) {
  return (
    <Campo
      etiqueta={props.etiqueta}
      ayuda={props.ayuda}
      valor={props.resultado[props.campo] ?? ''}
      alCambiar={(texto) => {
        props.alCambiar(con(props.resultado, props.campo, texto));
      }}
    />
  );
}

function Cuenta(props: Props & { campo: 'rondas' | 'reps'; etiqueta: string }) {
  return (
    <CampoCantidad
      admiteCero
      etiqueta={props.etiqueta}
      valor={props.resultado[props.campo]}
      alCambiar={(valor) => {
        props.alCambiar(con(props.resultado, props.campo, valor));
      }}
    />
  );
}

function Tiempo({ resultado, alCambiar }: Props) {
  return (
    <>
      <span className={ui.eyebrow}>Tu tiempo</span>
      <Dial
        etiqueta="Tu tiempo"
        segundos={resultado.tiempoSeg ?? 0}
        alCambiar={(segundos) => {
          // Si se corrige el tiempo, ya no es el aproximado que se había anotado.
          const exacto = con(resultado, 'aproximado', undefined);
          alCambiar(con(exacto, 'tiempoSeg', segundos || undefined));
        }}
      />
    </>
  );
}

/** Para cuando se terminó después del cap, con o sin haber visto el reloj. */
function PasadoDelCap({ resultado, alCambiar }: Props) {
  const puesto = Boolean(resultado.pasadoDelCap);
  return (
    <button
      type="button"
      className={ui.chip}
      aria-pressed={puesto}
      onClick={() => {
        alCambiar(con(resultado, 'pasadoDelCap', puesto ? undefined : true));
      }}
    >
      Me pasé del time cap
    </button>
  );
}

function TiemposPorSet({ resultado, alCambiar }: Props) {
  const tiempos = resultado.tiemposPorSetSeg ?? [0];
  const guardar = (nuevos: number[]) => {
    const hay = nuevos.some((t) => t > 0);
    // Un set sin tiempo todavía no es un dato, salvo que haya otros después.
    alCambiar(con(resultado, 'tiemposPorSetSeg', hay || nuevos.length > 1 ? nuevos : undefined));
  };
  return (
    <>
      {tiempos.map((segundos, i) => (
        <div key={i} className={styles.set}>
          <span className={ui.eyebrow}>Set {i + 1}</span>
          <Dial
            etiqueta={`Tiempo del set ${String(i + 1)}`}
            segundos={segundos}
            alCambiar={(nuevo) => {
              guardar(tiempos.map((t, j) => (j === i ? nuevo : t)));
            }}
          />
        </div>
      ))}
      <button
        type="button"
        className={styles.enlace}
        onClick={() => {
          guardar([...tiempos, 0]);
        }}
      >
        + Anotar otro set
      </button>
    </>
  );
}

function RepsPorRonda({ resultado, alCambiar, rondas }: Props & { rondas: number }) {
  const reps = Array.from({ length: rondas }, (_, i) => resultado.repsPorRonda?.[i] ?? 0);
  return (
    <div className={styles.dos}>
      {reps.map((valor, i) => (
        <CampoCantidad
          key={i}
          admiteCero
          etiqueta={`Reps ronda ${String(i + 1)}`}
          // Las que faltan se guardan en 0, pero se ven vacías para escribir encima.
          valor={valor || undefined}
          alCambiar={(nuevo) => {
            const nuevas = reps.map((n, j) => (j === i ? (nuevo ?? 0) : n));
            // El total anotado antes ya no corresponde: vuelve a salir de la suma.
            alCambiar({ ...con(resultado, 'reps', undefined), repsPorRonda: nuevas });
          }}
        />
      ))}
    </div>
  );
}

function MejorPeso({ resultado, alCambiar }: Props) {
  const mejor = resultado.mejorPeso;
  const unidad = mejor?.unidad ?? 'lb';
  return (
    <div className={styles.dos}>
      <CampoCantidad
        decimales
        etiqueta={`Peso más alto (${unidad})`}
        valor={mejor?.peso}
        alCambiar={(peso) => {
          alCambiar(con(resultado, 'mejorPeso', peso ? { ...mejor, unidad, peso } : undefined));
        }}
      />
      {mejor && (
        <CampoCantidad
          etiqueta="Reps"
          valor={mejor.reps}
          alCambiar={(reps) => {
            alCambiar({ ...resultado, mejorPeso: con(mejor, 'reps', reps) });
          }}
        />
      )}
    </div>
  );
}

const RESULTADOS: Record<Formato, (props: Props) => React.ReactNode> = {
  for_time: (p) => (
    <>
      <Tiempo {...p} />
      <PasadoDelCap {...p} />
      <Texto
        {...p}
        campo="llegoHasta"
        etiqueta="Si no terminaste, ¿hasta dónde llegaste?"
        ayuda="80 push-ups"
      />
    </>
  ),
  amrap: (p) => (
    <div className={styles.dos}>
      <Cuenta {...p} campo="rondas" etiqueta="Rondas" />
      <Cuenta {...p} campo="reps" etiqueta="Reps extra" />
    </div>
  ),
  emom: (p) => <Texto {...p} campo="texto" etiqueta="¿Cómo te fue?" ayuda="Completé los 10" />,
  tabata: (p) => <Cuenta {...p} campo="reps" etiqueta="Reps totales" />,
  intervalos: (p) => <TiemposPorSet {...p} />,
  fuerza: (p) => <MejorPeso {...p} />,
  otro: (p) => <Texto {...p} campo="texto" etiqueta="Resultado" ayuda="Como quieras anotarlo" />,
};

export function EditorResultado(props: Props & { formato: Formato; rondasDistintas: number }) {
  return (
    <div className={ui.tarjeta}>
      {props.rondasDistintas > 0 && <RepsPorRonda {...props} rondas={props.rondasDistintas} />}
      {RESULTADOS[props.formato](props)}
    </div>
  );
}
