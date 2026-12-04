import { sesionPorDefecto, type Preferencias, type Sesion } from '@irongrind/core';
import { useState } from 'react';
import { hoy } from '../formato';

const CLAVE = 'sesion';

/** La elección se recuerda solo el mismo día, para no tapar la rutina nueva de otro día. */
function elegidaHoy(preferencias: Preferencias): string | null {
  const [dia, id] = preferencias.leer(CLAVE)?.split('|') ?? [];
  return dia === hoy() ? (id ?? null) : null;
}

export function useSesionAbierta(sesiones: Sesion[], preferencias: Preferencias) {
  const [abiertaId, setAbiertaId] = useState(() => elegidaHoy(preferencias));
  const abierta = sesiones.find((s) => s.id === abiertaId) ?? sesionPorDefecto(sesiones, hoy());
  // Queda fija: terminar la sesión no debe saltar a otra pendiente.
  if (abierta && abierta.id !== abiertaId) setAbiertaId(abierta.id);

  function elegir(id: string) {
    preferencias.guardar(CLAVE, `${hoy()}|${id}`);
    setAbiertaId(id);
  }

  return { abierta, elegir };
}
