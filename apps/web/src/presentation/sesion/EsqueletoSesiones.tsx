import semanas from '../calendario/Semanas.module.css';
import selector from '../calendario/SelectorRutina.module.css';
import { clases } from '../ui/clases';
import ui from '../ui/controles.module.css';
import { Esqueleto } from '../ui/Esqueleto';
import barras from './Barras.module.css';
import estilos from './EsqueletoSesiones.module.css';
import plan from './PlanDelDia.module.css';
import styles from './Sesion.module.css';

const DIAS = [0, 1, 2, 3, 4, 5, 6];
const RENGLONES = [
  { nombre: '40%', ejercicio: false, anillo: true },
  { nombre: '85%', ejercicio: true, anillo: true },
  { nombre: '36%', ejercicio: true, anillo: true },
  { nombre: '48%', ejercicio: false, anillo: false },
];

/** La lista de la sesión en gris, con sus mismas medidas. */
export function EsqueletoSesiones() {
  return (
    <div className={styles.pantallaSesion} role="status">
      <span className={ui.soloLector}>Cargando…</span>
      <div className={styles.vista}>
        <Calendario />
        <div className={styles.encabezado}>
          <div className={styles.titulo}>
            <Esqueleto ancho="85%" />
          </div>
          <div className={styles.resumenPlan}>
            <Esqueleto ancho="55%" />
          </div>
          <div className={estilos.objetivo}>
            <Esqueleto ancho="80px" />
          </div>
        </div>
        <Lista />
      </div>
      <div className={styles.pie}>
        <div className={barras.barra}>
          <Esqueleto forma="bloque" />
        </div>
      </div>
    </div>
  );
}

function Calendario() {
  return (
    <div className={selector.selector}>
      <div className={selector.cabeza}>
        <div className={selector.mes}>
          <Esqueleto ancho="104px" />
        </div>
        <Esqueleto forma="bloque" ancho="var(--toque-min)" />
      </div>
      <div>
        <div className={semanas.semana}>
          {DIAS.map((dia) => (
            <div key={dia} className={clases(semanas.letra, estilos.letra)}>
              <Esqueleto ancho="10px" />
            </div>
          ))}
        </div>
        <div className={semanas.semana}>
          {DIAS.map((dia) => (
            <div key={dia} className={clases(semanas.dia, estilos.dia)}>
              <Esqueleto forma="bloque" ancho="20px" alto="var(--texto-lg)" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Lista() {
  return (
    <ul className={plan.lista}>
      {RENGLONES.map((renglon) => (
        <li key={renglon.nombre}>
          <div className={plan.renglon}>
            <span className={plan.marca}>{renglon.ejercicio && <Esqueleto ancho="14px" />}</span>
            <span className={plan.nombre}>
              <Esqueleto ancho={renglon.nombre} />
            </span>
            {renglon.anillo && <Esqueleto forma="circulo" />}
            <span className={estilos.flecha} />
          </div>
        </li>
      ))}
    </ul>
  );
}
