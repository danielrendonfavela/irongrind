import {
  anotarEjercicio,
  nombreEnUso,
  type EjercicioPlan,
  type RegistroEjercicio,
  type UltimaVez,
  type Unidad,
} from '@irongrind/core';
import { clases } from '../ui/clases';
import ui from '../ui/controles.module.css';
import { AccionesEjercicio } from './AccionesEjercicio';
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
  alElegirUnidad: (unidad: Unidad) => void;
  alMarcar: (indice: number) => void;
}

export function TarjetaEjercicio(props: Props) {
  const { ejercicio, registro, unidad, ultima, cambiar } = props;
  const efectivas = registro.series.filter((s) => !s.aproximacion);
  const completo = efectivas.length > 0 && efectivas.every((s) => s.hecha);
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
      <Prescripcion ejercicio={ejercicio} unidad={unidad} />
      {nombre !== ejercicio.nombre && (
        <p className={ui.aviso}>Cambiado por la alternativa. Original: {ejercicio.nombre}.</p>
      )}
      {ejercicio.indicaciones && <p className={ui.tenue}>{ejercicio.indicaciones}</p>}
      {ultima && <p className={styles.ultima}>{textoUltimaVez(ultima, unidad)}</p>}
      {!registro.omitido && <TablaSeries {...props} />}
      <AccionesEjercicio ejercicio={ejercicio} registro={registro} cambiar={cambiar} />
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
    </section>
  );
}

function Titulo({
  ejercicio,
  registro,
  unidad,
  nombre,
  alElegirUnidad,
}: Props & { nombre: string }) {
  const efectivas = registro.series.filter((s) => !s.aproximacion);
  const hechas = efectivas.filter((s) => s.hecha).length;
  return (
    <div className={styles.cabeza}>
      <span className={styles.bloque}>{ejercicio.bloque}</span>
      <div className={styles.nombre}>
        <h2 className={ui.titulo2}>{nombre}</h2>
        {ejercicio.patron && <p className={ui.eyebrow}>{ejercicio.patron}</p>}
        <div className={ui.fila}>
          <div className={styles.unidades} role="group" aria-label={`Unidad de ${nombre}`}>
            {(['lb', 'kg'] as const).map((u) => (
              <button
                key={u}
                aria-pressed={unidad === u}
                onClick={() => {
                  alElegirUnidad(u);
                }}
              >
                {u}
              </button>
            ))}
          </div>
          <span className={styles.pildora}>
            {registro.omitido ? 'omitido' : `${String(hechas)}/${String(efectivas.length)}`}
          </span>
        </div>
      </div>
    </div>
  );
}
