import {
  alternarPaso,
  alternarSerieHecha,
  descansoTras,
  empezar,
  estadoDeSesion,
  obtenerRegistroEjercicio,
  pausar,
  reanudar,
  type Alarma,
  type EjercicioPlan,
  type Lista,
  type Pantalla,
  type Preferencias,
  type Sesion,
  type SesionRepository,
} from '@irongrind/core';
import { useDescanso } from '../descanso/useDescanso';
import { usePantalla } from './usePantalla';
import { useRegistro } from './useRegistro';

export interface DispositivoServicios {
  alarma: Alarma;
  pantalla: Pantalla;
  preferencias: Preferencias;
}

interface Props {
  sesion: Sesion;
  repositorio: SesionRepository;
  dispositivo: DispositivoServicios;
}

/** Estado y acciones de la sesión abierta. */
export function useSesionActiva({ sesion, repositorio, dispositivo }: Props) {
  const { registro, cambiar, guardado } = useRegistro(sesion, repositorio);
  const descanso = useDescanso(dispositivo.alarma);
  usePantalla(dispositivo.pantalla, estadoDeSesion(registro) === 'en_curso');

  function comenzar() {
    cambiar((r) => empezar(r, new Date()));
  }

  function pausarSesion() {
    cambiar((r) => pausar(r, new Date()));
    descanso.pausar();
  }

  function reanudarSesion() {
    cambiar((r) => reanudar(r, new Date()));
    descanso.reanudar();
  }

  function marcar(ejercicio: EjercicioPlan, indice: number) {
    dispositivo.alarma.preparar();
    const siguiente = alternarSerieHecha(registro, ejercicio.id, indice, new Date());
    cambiar(() => siguiente);
    if (!obtenerRegistroEjercicio(siguiente, ejercicio.id).series[indice]?.hecha) return;
    const toca = descansoTras({ ...sesion, registro: siguiente }, ejercicio.id);
    if (toca) descanso.empezar(toca);
    else descanso.parar();
  }

  const alternar = (lista: Lista) => (indice: number) => {
    cambiar((r) => alternarPaso(r, lista, indice));
  };

  return {
    registro,
    cambiar,
    guardado,
    descanso,
    comenzar,
    pausar: pausarSesion,
    reanudar: reanudarSesion,
    marcar,
    alternar,
  };
}
