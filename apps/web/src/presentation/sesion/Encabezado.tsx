import type { Estadisticas, RegistroSesion, Sesion } from '@irongrind/core';
import { fechaLarga } from '../formato';
import { clases } from '../ui/clases';
import ui from '../ui/controles.module.css';
import { Reloj } from './Reloj';
import styles from './Sesion.module.css';

interface Props {
  sesion: Sesion;
  estadisticas: Estadisticas;
  registro: RegistroSesion;
  pantallaEncendida: boolean;
  alEmpezar: () => void;
  alAlternarPantalla: () => void;
}

export function Encabezado({ sesion, estadisticas, registro, ...acciones }: Props) {
  const { plan } = sesion;
  const { hechas, totales, volumen } = estadisticas;
  const avance = totales ? Math.round((hechas / totales) * 100) : 0;
  return (
    <header className={styles.encabezado}>
      <h1 className={styles.titulo}>{plan.titulo}</h1>
      <div className={styles.meta}>
        <span>{fechaLarga(plan.fecha)}</span>
        {plan.duracionEstimadaMin && <span>~{plan.duracionEstimadaMin} min</span>}
        <span>{plan.ejercicios.length} ejercicios</span>
        <span>
          {hechas}/{totales} series
        </span>
        {volumen > 0 && <span>{volumen.toLocaleString('es-MX')} lb de volumen</span>}
      </div>
      {plan.objetivo && <p className={ui.tenue}>{plan.objetivo}</p>}
      <div className={styles.progreso} aria-hidden="true">
        <i style={{ width: `${String(avance)}%` }} />
      </div>
      <div className={ui.fila}>
        {registro.inicio ? (
          <Reloj inicio={registro.inicio} fin={registro.fin} />
        ) : (
          <button className={clases(ui.boton, ui.primario)} onClick={acciones.alEmpezar}>
            Empezar sesión
          </button>
        )}
        <button
          className={clases(ui.boton, ui.chico)}
          aria-pressed={acciones.pantallaEncendida}
          onClick={acciones.alAlternarPantalla}
        >
          Pantalla encendida: {acciones.pantallaEncendida ? 'sí' : 'no'}
        </button>
      </div>
    </header>
  );
}
