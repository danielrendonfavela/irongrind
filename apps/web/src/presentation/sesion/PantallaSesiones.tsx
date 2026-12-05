import type { Portapapeles, Sesion, SesionesGuardadas, SesionRepository } from '@irongrind/core';
import { useEffect, useState } from 'react';
import { fechaLarga } from '../formato';
import { Importar } from '../importar/Importar';
import { useImportar } from '../importar/useImportar';
import { clases } from '../ui/clases';
import ui from '../ui/controles.module.css';
import { SesionActiva, type DispositivoServicios } from './SesionActiva';
import styles from './Sesion.module.css';
import { useSesionAbierta } from './useSesionAbierta';

interface Props {
  usuarioId: string;
  repositorio: SesionRepository;
  dispositivo: DispositivoServicios & { portapapeles: Portapapeles };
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

export function PantallaSesiones({ usuarioId, repositorio, dispositivo }: Props) {
  const { guardadas, fallo } = useSesiones(repositorio);
  const sesiones = guardadas?.sesiones ?? [];
  const { abierta, elegir } = useSesionAbierta(sesiones, dispositivo.preferencias);
  const importacion = useImportar(repositorio, elegir);

  if (fallo) return <SinAcceso usuarioId={usuarioId} />;
  if (!guardadas) return <p>Cargando sesiones…</p>;

  if (importacion.importando) {
    return (
      <Importar
        existentes={sesiones}
        portapapeles={dispositivo.portapapeles}
        alGuardar={importacion.guardar}
        alCancelar={importacion.cerrar}
      />
    );
  }

  return (
    <>
      <Avisos ilegibles={guardadas.ilegibles.length} noImportada={importacion.fallo} />
      {abierta ? (
        <div className={styles.sesion}>
          <Selector sesiones={sesiones} actualId={abierta.id} alElegir={elegir} />
          <SesionActiva
            key={abierta.id}
            sesion={abierta}
            sesiones={sesiones}
            repositorio={repositorio}
            dispositivo={dispositivo}
          />
        </div>
      ) : (
        <p className={ui.tenue}>Todavía no hay sesiones. Importa tu primera rutina.</p>
      )}
      <button className={clases(ui.boton, !abierta && ui.primario)} onClick={importacion.abrir}>
        Importar rutina
      </button>
    </>
  );
}

function Avisos({ ilegibles, noImportada }: { ilegibles: number; noImportada: boolean }) {
  return (
    <>
      {ilegibles > 0 && (
        <p role="alert" className={ui.aviso}>
          {ilegibles} sesión(es) no se pudieron leer.
        </p>
      )}
      {noImportada && (
        <p role="alert" className={ui.aviso}>
          No se pudo guardar la rutina importada. Inténtalo de nuevo.
        </p>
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

/** Una cuenta fuera de la lista de permitidos llega aquí: el ID es lo que hay que agregar. */
function SinAcceso({ usuarioId }: { usuarioId: string }) {
  return (
    <div role="alert" className={ui.aviso}>
      <p>No se pudieron cargar tus sesiones. Puede que esta cuenta no tenga acceso todavía.</p>
      <p>
        ID de la cuenta: <b>{usuarioId}</b>
      </p>
    </div>
  );
}
