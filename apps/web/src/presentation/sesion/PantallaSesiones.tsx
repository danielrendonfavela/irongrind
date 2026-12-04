import { type Sesion, type SesionesGuardadas, type SesionRepository } from '@irongrind/core';
import { useEffect, useState } from 'react';
import { fechaLarga } from '../formato';
import { clases } from '../ui/clases';
import ui from '../ui/controles.module.css';
import { SesionActiva, type DispositivoServicios } from './SesionActiva';
import styles from './Sesion.module.css';
import { useSesionAbierta } from './useSesionAbierta';

interface Props {
  repositorio: SesionRepository;
  dispositivo: DispositivoServicios;
}

function useSesiones(repositorio: SesionRepository) {
  const [guardadas, setGuardadas] = useState<SesionesGuardadas | null>(null);
  const [fallo, setFallo] = useState(false);
  useEffect(
    () =>
      repositorio.observar(setGuardadas, () => {
        setFallo(true);
      }),
    [repositorio],
  );
  return { guardadas, fallo };
}

export function PantallaSesiones({ repositorio, dispositivo }: Props) {
  const { guardadas, fallo } = useSesiones(repositorio);
  const { abierta: actual, elegir } = useSesionAbierta(
    guardadas?.sesiones ?? [],
    dispositivo.preferencias,
  );

  if (fallo) return <p role="alert">No se pudieron cargar tus sesiones. Recarga más tarde.</p>;
  if (!guardadas) return <p>Cargando sesiones…</p>;
  const { sesiones, ilegibles } = guardadas;

  return (
    <>
      {ilegibles.length > 0 && (
        <p role="alert" className={ui.aviso}>
          {ilegibles.length} sesión(es) no se pudieron leer.
        </p>
      )}
      {!actual && (
        <p className={ui.tenue}>Todavía no hay sesiones. Aquí aparecerán las que te armen.</p>
      )}
      {actual && (
        <div className={styles.sesion}>
          <Selector sesiones={sesiones} actualId={actual.id} alElegir={elegir} />
          <SesionActiva
            key={actual.id}
            sesion={actual}
            sesiones={sesiones}
            repositorio={repositorio}
            dispositivo={dispositivo}
          />
        </div>
      )}
    </>
  );
}

function Selector(props: { sesiones: Sesion[]; actualId: string; alElegir: (id: string) => void }) {
  const recientes = [...props.sesiones].sort((a, b) => b.plan.fecha.localeCompare(a.plan.fecha));
  return (
    <select
      className={clases(ui.boton, styles.selector)}
      aria-label="Elegir sesión"
      value={props.actualId}
      onChange={(e) => {
        props.alElegir(e.target.value);
        window.scrollTo(0, 0);
      }}
    >
      {recientes.map((s) => (
        <option key={s.id} value={s.id}>
          {fechaLarga(s.plan.fecha)} · {s.plan.titulo}
          {s.registro.fin ? ' (completada)' : ''}
        </option>
      ))}
    </select>
  );
}
