import { bajar } from '../../calendario/bajar';
import { Hoja } from '../../calendario/Hoja';
import ui from '../../ui/controles.module.css';

/** Salir con algo escrito pide confirmación: no hay borrador guardado. */
export function Descartar(props: { alDescartar: () => void; alSeguir: () => void }) {
  return (
    <Hoja etiqueta="Salir sin guardar" alCerrar={props.alSeguir}>
      <h2 className={ui.titulo2}>¿Salir sin guardar?</h2>
      <p className={ui.tenue}>Se pierde lo que escribiste.</p>
      <button
        type="button"
        className={ui.boton}
        onClick={(e) => {
          bajar(e.currentTarget, props.alDescartar);
        }}
      >
        Salir sin guardar
      </button>
      <button
        type="button"
        className={ui.boton}
        onClick={(e) => {
          bajar(e.currentTarget, props.alSeguir);
        }}
      >
        Seguir anotando
      </button>
    </Hoja>
  );
}
