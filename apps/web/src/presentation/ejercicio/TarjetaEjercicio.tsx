import {
  anotarEjercicio,
  avanceEjercicio,
  nombreEnUso,
  type EjercicioPlan,
  type RegistroEjercicio,
  type UltimaVez,
  type Unidad,
} from '@irongrind/core';
import { clases } from '../ui/clases';
import ui from '../ui/controles.module.css';
import { BotonAlternativa, ControlSeries, EnlaceOmitir } from './AccionesEjercicio';
import styles from './Ejercicio.module.css';
import { Prescripcion } from './Prescripcion';
import { TablaSeries } from './TablaSeries';
import { textoUltimaVez } from './textos';
import type { Cambiar } from './tipos';

interface Props {
  ejercicio: EjercicioPlan;
  registro: RegistroEjercicio;
  unidad: Unidad;
  ultima: UltimaVez | null;
  cambiar: Cambiar;
  alMarcar: (indice: number) => void;
}

export function TarjetaEjercicio(props: Props) {
  const { ejercicio, registro, unidad, ultima, cambiar } = props;
  const { completo } = avanceEjercicio(registro);
  const nombre = nombreEnUso(ejercicio, registro);
  return (
    <section
      className={clases(
        ui.tarjeta,
        completo && styles.completo,
        registro.omitido && styles.omitido,
      )}
    >
      <Titulo {...props} nombre={nombre} />
      <div className={styles.linea}>
        <Prescripcion ejercicio={ejercicio} unidad={unidad} />
        {!registro.omitido && <ControlSeries {...props} />}
      </div>
      {nombre !== ejercicio.nombre && (
        <p className={ui.aviso}>Cambiado por la alternativa. Original: {ejercicio.nombre}.</p>
      )}
      {ejercicio.indicaciones && <p className={ui.tenue}>{ejercicio.indicaciones}</p>}
      <BotonAlternativa {...props} />
      {ultima && <p className={styles.ultima}>{textoUltimaVez(ultima, unidad)}</p>}
      {!registro.omitido && <TablaSeries {...props} />}
      <textarea
        className={ui.area}
        aria-label={`Nota de ${nombre}`}
        placeholder="Nota: molestias, cómo se sintió, ajuste de agarre…"
        value={registro.nota}
        onChange={(e) => {
          const nota = e.target.value;
          cambiar((r) => anotarEjercicio(r, ejercicio.id, nota));
        }}
      />
      <EnlaceOmitir {...props} />
    </section>
  );
}

function Titulo({ ejercicio, registro, nombre }: Props & { nombre: string }) {
  const { hechas, totales } = avanceEjercicio(registro);
  return (
    <div className={styles.cabeza}>
      <span className={styles.bloque}>{ejercicio.bloque}</span>
      <div className={styles.nombre}>
        <h2 className={ui.titulo2}>{nombre}</h2>
        {ejercicio.patron && <p className={ui.eyebrow}>{ejercicio.patron}</p>}
      </div>
      <span className={styles.pildora}>
        {registro.omitido ? 'omitido' : `${String(hechas)}/${String(totales)}`}
      </span>
    </div>
  );
}
