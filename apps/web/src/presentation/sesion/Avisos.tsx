import type { useWorkouts } from '../crossfit/useWorkouts';
import ui from '../ui/controles.module.css';

export function Avisos(props: {
  ilegibles: number;
  noImportada: boolean;
  crossfit: ReturnType<typeof useWorkouts>;
}) {
  return (
    <>
      {props.ilegibles > 0 && (
        <p role="alert" className={ui.aviso}>
          {props.ilegibles} sesión(es) no se pudieron leer.
        </p>
      )}
      {props.noImportada && (
        <p role="alert" className={ui.aviso}>
          No se pudo guardar la rutina. Inténtalo de nuevo.
        </p>
      )}
      {props.crossfit.fallo && (
        <p role="alert" className={ui.aviso}>
          No se pudieron cargar tus workouts de CrossFit.
        </p>
      )}
      {props.crossfit.noGuardado && (
        <p role="alert" className={ui.aviso}>
          No se pudo guardar el workout. Inténtalo de nuevo.
        </p>
      )}
      {props.crossfit.noBorrado && (
        <p role="alert" className={ui.aviso}>
          No se pudo borrar el workout. Inténtalo de nuevo.
        </p>
      )}
    </>
  );
}
