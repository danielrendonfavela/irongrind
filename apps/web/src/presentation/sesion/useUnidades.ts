import type { EjercicioPlan, Preferencias, Unidad } from '@irongrind/core';
import { useCallback, useState } from 'react';

/** Unidad en la que se ve cada ejercicio (por nombre); por defecto, la del plan. */
export function useUnidades(preferencias: Preferencias) {
  const [elegidas, setElegidas] = useState<Record<string, Unidad>>({});

  const unidadDe = useCallback(
    (ejercicio: EjercicioPlan): Unidad => {
      const guardada =
        elegidas[ejercicio.nombre] ?? preferencias.leer(`unidad.${ejercicio.nombre}`);
      return guardada === 'lb' || guardada === 'kg' ? guardada : ejercicio.unidad;
    },
    [elegidas, preferencias],
  );

  const elegir = useCallback(
    (ejercicio: EjercicioPlan, unidad: Unidad) => {
      preferencias.guardar(`unidad.${ejercicio.nombre}`, unidad);
      setElegidas((actual) => ({ ...actual, [ejercicio.nombre]: unidad }));
    },
    [preferencias],
  );

  return { unidadDe, elegir };
}
