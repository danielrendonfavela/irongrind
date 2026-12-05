import {
  anotarCierre,
  reabrir,
  terminar,
  type Energia,
  type Estadisticas,
  type RegistroSesion,
} from '@irongrind/core';
import { clases } from '../ui/clases';
import ui from '../ui/controles.module.css';
import { Resumen } from './Resumen';

const ESFUERZOS = [5, 6, 7, 8, 9, 10];
const ENERGIAS: Energia[] = ['Baja', 'Normal', 'Alta'];

interface Props {
  registro: RegistroSesion;
  estadisticas: Estadisticas;
  cambiar: (cambio: (actual: RegistroSesion) => RegistroSesion) => void;
  alTerminar: () => void;
}

export function Cierre({ registro, estadisticas, cambiar, alTerminar }: Props) {
  return (
    <section className={ui.tarjeta}>
      <h2 className={ui.eyebrow}>Cierre de la sesión</h2>
      <Opciones
        titulo="Esfuerzo de la sesión (RPE 1–10)"
        opciones={ESFUERZOS}
        elegida={registro.rpe}
        // Tocar otra vez la opción elegida la borra.
        alElegir={(rpe) => {
          cambiar((r) => anotarCierre(r, { rpe: r.rpe === rpe ? null : rpe }));
        }}
      />
      <Opciones
        titulo="Energía"
        opciones={ENERGIAS}
        elegida={registro.energia}
        alElegir={(energia) => {
          cambiar((r) => anotarCierre(r, { energia: r.energia === energia ? null : energia }));
        }}
      />
      <Textos registro={registro} cambiar={cambiar} />
      {registro.fin ? (
        <>
          <Resumen inicio={registro.inicio} fin={registro.fin} estadisticas={estadisticas} />
          <button
            className={clases(ui.boton, ui.chico)}
            onClick={() => {
              cambiar(reabrir);
            }}
          >
            Reabrir sesión
          </button>
        </>
      ) : (
        <button
          className={clases(ui.boton, ui.primario)}
          onClick={() => {
            cambiar((r) => terminar(r, new Date()));
            alTerminar();
          }}
        >
          Terminar sesión
        </button>
      )}
    </section>
  );
}

function Opciones<T extends string | number>(props: {
  titulo: string;
  opciones: T[];
  elegida: T | undefined;
  alElegir: (opcion: T) => void;
}) {
  return (
    <div className={ui.campo}>
      <span>{props.titulo}</span>
      <div className={ui.fila}>
        {props.opciones.map((opcion) => (
          <button
            key={opcion}
            className={ui.chip}
            aria-pressed={props.elegida === opcion}
            onClick={() => {
              props.alElegir(opcion);
            }}
          >
            {opcion}
          </button>
        ))}
      </div>
    </div>
  );
}

function Textos({ registro, cambiar }: Pick<Props, 'registro' | 'cambiar'>) {
  return (
    <>
      <label className={ui.campo}>
        <span>Molestias o dolor</span>
        <textarea
          className={ui.area}
          placeholder="Dónde y qué tanto (p. ej. rodilla izq. leve)"
          value={registro.molestias}
          onChange={(e) => {
            const molestias = e.target.value;
            cambiar((r) => anotarCierre(r, { molestias }));
          }}
        />
      </label>
      <label className={ui.campo}>
        <span>Notas generales</span>
        <textarea
          className={ui.area}
          placeholder="Gimnasio lleno, qué cambiarías, cómo llegaste…"
          value={registro.notas}
          onChange={(e) => {
            const notas = e.target.value;
            cambiar((r) => anotarCierre(r, { notas }));
          }}
        />
      </label>
    </>
  );
}
