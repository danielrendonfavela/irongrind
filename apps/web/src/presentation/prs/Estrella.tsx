import { Icono } from '../calendario/Icono';
import { clases } from '../ui/clases';
import styles from './Filtros.module.css';
import type { Favoritos } from './useFavoritos';

export function Estrella(props: { favoritos: Favoritos; clave: string; nombre: string }) {
  const es = props.favoritos.tiene(props.clave);
  return (
    <button
      type="button"
      className={clases(styles.estrella, es && styles.marcada)}
      aria-pressed={es}
      aria-label={`Favorito: ${props.nombre}`}
      onClick={() => {
        props.favoritos.alternar(props.clave);
      }}
    >
      <Icono nombre={es ? 'estrellaLlena' : 'estrella'} />
    </button>
  );
}
