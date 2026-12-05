import type { RegistroSesion, Sesion, SesionRepository } from '@irongrind/core';
import { useCallback, useEffect, useRef, useState } from 'react';

export type EstadoGuardado =
  | { tipo: 'sinCambios' }
  | { tipo: 'pendiente' }
  | { tipo: 'subiendo' }
  | { tipo: 'guardado'; hora: Date }
  | { tipo: 'error' };

const ESPERA_MS = 700;

/**
 * El registro en pantalla. Los cambios se agrupan un momento y se guardan solos; si la app se
 * oculta o se cambia de sesión, se guardan al instante porque iOS puede cerrarla sin avisar.
 */
export function useRegistro(sesion: Sesion, repositorio: SesionRepository) {
  const [local, setLocal] = useState({ origen: sesion.registro, registro: sesion.registro });
  const [guardado, setGuardado] = useState<EstadoGuardado>({ tipo: 'sinCambios' });
  // Llegó una versión nueva de la base: se adopta, salvo que haya cambios sin guardar aquí.
  if (local.origen !== sesion.registro) {
    const conservar = guardado.tipo === 'pendiente';
    setLocal({ origen: sesion.registro, registro: conservar ? local.registro : sesion.registro });
  }
  const guardar = useGuardadoDiferido(sesion.id, repositorio, setGuardado);

  const cambiar = useCallback(
    (cambio: (actual: RegistroSesion) => RegistroSesion) => {
      const registro = cambio(local.registro);
      setLocal({ origen: local.origen, registro });
      guardar(registro);
    },
    [local, guardar],
  );

  return { registro: local.registro, cambiar, guardado };
}

function useGuardadoDiferido(
  id: string,
  repositorio: SesionRepository,
  avisar: (estado: EstadoGuardado) => void,
) {
  const pendiente = useRef<RegistroSesion | null>(null);
  const temporizador = useRef<ReturnType<typeof setTimeout>>(undefined);

  const vaciar = useCallback(() => {
    const registro = pendiente.current;
    if (!registro) return;
    pendiente.current = null;
    clearTimeout(temporizador.current);
    avisar({ tipo: 'subiendo' });
    repositorio.guardarRegistro(id, registro).then(
      () => {
        if (!pendiente.current) avisar({ tipo: 'guardado', hora: new Date() });
      },
      () => {
        avisar({ tipo: 'error' });
      },
    );
  }, [id, repositorio, avisar]);

  useEffect(() => {
    document.addEventListener('visibilitychange', vaciar);
    window.addEventListener('pagehide', vaciar);
    return () => {
      document.removeEventListener('visibilitychange', vaciar);
      window.removeEventListener('pagehide', vaciar);
      vaciar();
    };
  }, [vaciar]);

  return useCallback(
    (registro: RegistroSesion) => {
      pendiente.current = registro;
      avisar({ tipo: 'pendiente' });
      clearTimeout(temporizador.current);
      temporizador.current = setTimeout(vaciar, ESPERA_MS);
    },
    [vaciar, avisar],
  );
}
