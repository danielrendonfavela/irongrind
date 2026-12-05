import {
  alternarPaso,
  alternarSerieHecha,
  descansoTras,
  empezar,
  obtenerRegistroEjercicio,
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
  const pantalla = usePantalla(dispositivo.pantalla);

  function comenzar() {
    cambiar((r) => empezar(r, new Date()));
    void pantalla.encender();
  }

  function marcar(ejercicio: EjercicioPlan, indice: number) {
    dispositivo.alarma.preparar();
    const siguiente = alternarSerieHecha(registro, ejercicio.id, indice, new Date());
    cambiar(() => siguiente);
    if (!obtenerRegistroEjercicio(siguiente, ejercicio.id).series[indice]?.hecha) return;
    if (!registro.inicio) void pantalla.encender();
    const toca = descansoTras({ ...sesion, registro: siguiente }, ejercicio.id);
    if (toca) descanso.empezar(toca);
    else descanso.parar();
  }

  const alternar = (lista: Lista) => (indice: number) => {
    cambiar((r) => alternarPaso(r, lista, indice));
  };

  return { registro, cambiar, guardado, descanso, pantalla, comenzar, marcar, alternar };
}
