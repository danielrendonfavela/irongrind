import { useEffect, useState } from 'react';
import { reloj } from '../formato';
import styles from './Sesion.module.css';

export function duracion(inicio: string, fin: string | undefined, ahora: number): number {
  return ((fin ? Date.parse(fin) : ahora) - Date.parse(inicio)) / 1000;
}

export function Reloj({ inicio, fin }: { inicio: string; fin?: string | undefined }) {
  const [ahora, setAhora] = useState(() => Date.now());
  useEffect(() => {
    if (fin) return;
    const tic = setInterval(() => {
      setAhora(Date.now());
    }, 1000);
    return () => {
      clearInterval(tic);
    };
  }, [fin]);
  return <span className={styles.reloj}>{reloj(duracion(inicio, fin, ahora))}</span>;
}
