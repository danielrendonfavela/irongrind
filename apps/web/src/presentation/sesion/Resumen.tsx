import type { Estadisticas } from '@irongrind/core';
import { reloj } from '../formato';
import { duracion } from './Reloj';
import styles from './Sesion.module.css';

interface Props {
  inicio: string | undefined;
  fin: string;
  estadisticas: Estadisticas;
}

export function Resumen({ inicio, fin, estadisticas }: Props) {
  const { hechas, totales, volumen } = estadisticas;
  return (
    <dl className={styles.resumen}>
      <div>
        <dt>duración</dt>
        <dd>{reloj(duracion(inicio ?? fin, fin, 0))}</dd>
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
