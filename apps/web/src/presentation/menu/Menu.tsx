import type { CSSProperties } from 'react';
import { clases } from '../ui/clases';
import ui from '../ui/controles.module.css';
import styles from './Menu.module.css';
import { useMenuCompacto } from './useMenuCompacto';

const PESTANAS = [
  {
    id: 'workouts',
    texto: 'Workouts',
    trazo: 'M6 5h12a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V7a2 2 0 012-2zM4 10h16M8 3v4M16 3v4',
  },
  {
    id: 'prs',
    texto: 'PRs',
    trazo:
      'M7 4h10v5a5 5 0 01-10 0zM7 6H4c0 3 1.5 4.5 3.5 4.5M17 6h3c0 3-1.5 4.5-3.5 4.5M12 14v6M8 20h8',
  },
  {
    id: 'ajustes',
    texto: 'Ajustes',
    trazo:
      'M4 7h9M19 7h1M4 17h1M11 17h9M13 7a3 3 0 106 0 3 3 0 10-6 0M5 17a3 3 0 106 0 3 3 0 10-6 0',
  },
] as const;

export type Pestana = (typeof PESTANAS)[number]['id'];

/** Siempre a la vista, flotando abajo. */
export function Menu({ activa, alElegir }: { activa: Pestana; alElegir: (p: Pestana) => void }) {
  const { compacto, agrandar } = useMenuCompacto();
  const indice = PESTANAS.findIndex((p) => p.id === activa);
  return (
    <nav className={clases(styles.menu, compacto && styles.compacto)} aria-label="Secciones">
      <div className={styles.pestanas} style={{ '--indice': indice } as CSSProperties}>
        {PESTANAS.map((p) => (
          <button
            key={p.id}
            className={styles.pestana}
            aria-current={p.id === activa ? 'page' : undefined}
            onClick={() => {
              agrandar();
              alElegir(p.id);
            }}
          >
            <svg className={clases(ui.icono, styles.icono)} viewBox="0 0 24 24" aria-hidden="true">
              <path d={p.trazo} />
            </svg>
            {p.texto}
          </button>
        ))}
      </div>
    </nav>
  );
}
