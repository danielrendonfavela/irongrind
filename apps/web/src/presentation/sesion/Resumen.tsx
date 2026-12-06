import { segundosActivos, type Estadisticas, type RegistroSesion } from '@irongrind/core';
import { reloj } from '../formato';
import styles from './Sesion.module.css';

interface Props {
  registro: RegistroSesion;
  fin: string;
  estadisticas: Estadisticas;
}

export function Resumen({ registro, fin, estadisticas }: Props) {
  const { hechas, totales, volumen } = estadisticas;
  return (
    <dl className={styles.resumen}>
      <div>
        <dt>duración</dt>
        <dd>{reloj(segundosActivos(registro, new Date(fin)))}</dd>
      </div>
      <div>
        <dt>series</dt>
        <dd>
          {hechas}/{totales}
        </dd>
      </div>
      <div>
        <dt>lb de volumen</dt>
        <dd>{volumen.toLocaleString('es-MX')}</dd>
      </div>
    </dl>
  );
}
