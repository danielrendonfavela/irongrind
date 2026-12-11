import ui from '../ui/controles.module.css';

const TRAZOS = {
  abajo: 'M6 9l6 6 6-6',
  arriba: 'M6 15l6-6 6 6',
  izquierda: 'M15 6l-6 6 6 6',
  derecha: 'M9 6l6 6-6 6',
  palomita: 'M5 12.5l4.5 4.5L19 7.5',
  mancuerna: 'M3 9v6M7 6v12M17 6v12M21 9v6M7 12h10',
  filtros: 'M4 7h16M7 12h10M10 17h4',
  estrella: 'M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z',
  estrellaLlena: 'M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z',
  kettlebell: 'M8.5 11L7 6.5C6.5 4.5 8 3 10 3h4c2 0 3.5 1.5 3 3.5L15.5 11',
};

/** El cuerpo macizo de la kettlebell: solo con el contorno se confunde con un 8. */
const RELLENOS: Partial<Record<keyof typeof TRAZOS, string>> = {
  kettlebell: 'M8 21.5a7 7 0 118 0z',
  estrellaLlena: 'M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z',
};

export function Icono({ nombre }: { nombre: keyof typeof TRAZOS }) {
  return (
    <svg className={ui.icono} viewBox="0 0 24 24" aria-hidden="true">
      <path d={TRAZOS[nombre]} />
      {RELLENOS[nombre] && <path d={RELLENOS[nombre]} fill="currentColor" />}
    </svg>
  );
}
