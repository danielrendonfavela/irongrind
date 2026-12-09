import { enPausa, segundosActivos, type RegistroSesion } from '@irongrind/core';
import { useEffect, useState } from 'react';
import { reloj } from '../formato';
import { clases } from '../ui/clases';
import styles from './Sesion.module.css';

interface Props {
  registro: RegistroSesion;
  className?: string | undefined;
}

/** Al pausar o reanudar se monta de nuevo, para que no arranque con una hora vieja. */
export function Reloj(props: Props) {
  return <Marcador key={props.registro.pausadoDesde ?? 'corre'} {...props} />;
}

function Marcador({ registro, className }: Props) {
  const corre = !registro.fin && !enPausa(registro);
  const [ahora, setAhora] = useState(() => Date.now());
  useEffect(() => {
    if (!corre) return;
    const tic = setInterval(() => {
      setAhora(Date.now());
    }, 1000);
    return () => {
      clearInterval(tic);
    };
  }, [corre]);
  return (
    <span className={clases(styles.reloj, className)}>
      {reloj(segundosActivos(registro, new Date(ahora)))}
    </span>
  );
}
