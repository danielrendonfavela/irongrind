import ui from '../ui/controles.module.css';

const TRAZOS = {
  abajo: 'M6 9l6 6 6-6',
  arriba: 'M6 15l6-6 6 6',
  izquierda: 'M15 6l-6 6 6 6',
  derecha: 'M9 6l6 6-6 6',
  palomita: 'M5 12.5l4.5 4.5L19 7.5',
  mas: 'M5 12h.01M12 12h.01M19 12h.01',
};

export function Icono({ nombre }: { nombre: keyof typeof TRAZOS }) {
  return (
    <svg className={ui.icono} viewBox="0 0 24 24" aria-hidden="true">
      <path d={TRAZOS[nombre]} />
    </svg>
  );
}
