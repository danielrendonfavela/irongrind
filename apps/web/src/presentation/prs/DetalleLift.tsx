import { maximoDe, progreso, type Lift, type PuntoDeProgreso } from '@irongrind/core';
import { useState } from 'react';
import { fechaCorta } from '../formato';
import { Regreso } from '../sesion/Regreso';
import { useRegresarConElDedo } from '../sesion/useRegresarConElDedo';
import { Borrar } from '../ui/Borrar';
import ui from '../ui/controles.module.css';
import { Calculadora } from './Calculadora';
import { Grafica } from './Grafica';
import styles from './Prs.module.css';
import { origen, tituloDelMaximo } from './textos';

export function DetalleLift(props: {
  visible: boolean;
  lift: Lift;
  alVolver: () => void;
  alBorrar: (id: string) => void;
}) {
  const { lift } = props;
  useRegresarConElDedo(props.visible, props.alVolver);
  const maximo = maximoDe(lift.marcas);
  const puntos = progreso(lift.marcas);
  return (
    <>
      <Regreso texto="PRs" alVolver={props.alVolver} />
      <h1 className={styles.titulo}>{lift.nombre}</h1>
      {maximo ? (
        <span className={styles.etiqueta}>{tituloDelMaximo(maximo, lift)}</span>
      ) : (
        <p className={ui.tenue}>
          Sin máximo todavía: hace falta una serie de 10 reps o menos para calcularlo.
        </p>
      )}
      {maximo && lift.conPorcentajes && <Calculadora maximo={maximo.valor} />}
      {!lift.conPorcentajes && (
        <p className={ui.tenue}>Los de peso corporal no tienen porcentajes.</p>
      )}
      {puntos.length > 0 && <Progreso lift={lift} puntos={puntos} alBorrar={props.alBorrar} />}
    </>
  );
}

function Progreso(props: {
  lift: Lift;
  puntos: PuntoDeProgreso[];
  alBorrar: (id: string) => void;
}) {
  const { lift, puntos } = props;
  const [tocado, setTocado] = useState<number | null>(null);
  // Sin tocar nada se ve el más reciente.
  const elegido = Math.min(tocado ?? puntos.length - 1, puntos.length - 1);
  const punto = puntos[elegido];
  const primero = puntos[0];
  if (!punto || !primero) return null;
  const avance = (puntos.at(-1)?.valor ?? 0) - primero.valor;
  const mes = fechaCorta(primero.fecha).split(' ')[1] ?? '';
  return (
    <section className={ui.tarjeta}>
      <div className={styles.cabeza}>
        <h2 className={ui.eyebrow}>Tu progreso</h2>
        {avance > 0 && (
          <span className={styles.sube}>
            +{avance} lb desde {mes}
          </span>
        )}
      </div>
      <p className={styles.lectura} aria-live="polite">
        <b>{punto.valor} lb</b>
        <span className={ui.tenue}>{origen(punto, lift.porMano)}</span>
      </p>
      <Grafica
        etiqueta={`Máximo de ${lift.nombre} por fecha`}
        puntos={puntos}
        elegido={elegido}
        alElegir={setTocado}
      />
      {puntos.length > 1 && <p className={ui.tenue}>Toca la gráfica para ver cada serie.</p>}
      <BorrarSiEsAMano id={punto.marca.aMano} alBorrar={props.alBorrar} />
    </section>
  );
}

/** Lo que viene de una sesión se corrige en la sesión; lo anotado a mano, aquí. */
function BorrarSiEsAMano(props: { id: string | undefined; alBorrar: (id: string) => void }) {
  const { id } = props;
  if (!id) return null;
  return (
    <Borrar
      boton="Borrar este PR"
      pregunta="¿Borrar este PR?"
      alBorrar={() => {
        props.alBorrar(id);
      }}
    />
  );
}
