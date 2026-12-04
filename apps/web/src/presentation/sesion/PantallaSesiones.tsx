import { sesionPorDefecto, type SesionesGuardadas, type SesionRepository } from '@irongrind/core';
import { useEffect, useState } from 'react';
import { fechaLarga, hoy } from '../formato';
import ui from '../ui/controles.module.css';
import { SesionActiva, type DispositivoServicios } from './SesionActiva';
import styles from './Sesion.module.css';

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
  const [elegida, setElegida] = useState(() => dispositivo.preferencias.leer('sesion'));

  if (fallo) return <p role="alert">No se pudieron cargar tus sesiones. Recarga más tarde.</p>;
  if (!guardadas) return <p>Cargando sesiones…</p>;
  const { sesiones, ilegibles } = guardadas;
  const actual = sesiones.find((s) => s.id === elegida) ?? sesionPorDefecto(sesiones, hoy());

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
          <select
            className={ui.boton}
            aria-label="Elegir sesión"
            value={actual.id}
            onChange={(e) => {
              dispositivo.preferencias.guardar('sesion', e.target.value);
              setElegida(e.target.value);
              window.scrollTo(0, 0);
            }}
          >
            {[...sesiones]
              .sort((a, b) => b.plan.fecha.localeCompare(a.plan.fecha))
              .map((s) => (
                <option key={s.id} value={s.id}>
                  {fechaLarga(s.plan.fecha)} · {s.plan.titulo}
                  {s.registro.fin ? ' (completada)' : ''}
                </option>
              ))}
          </select>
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
