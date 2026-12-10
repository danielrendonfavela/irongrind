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
  const [elegidaId, setElegidaId] = useState(() => elegidaHoy(preferencias));
  const [fijadaId, setFijadaId] = useState<string | null>(null);
  const [diaTocado, setDiaTocado] = useState<string | null>(null);
  const buscar = (id: string | null) => sesiones.find((s) => s.id === id);
  const elegida = buscar(elegidaId);
  const abierta = elegida ?? buscar(fijadaId) ?? sesionPorDefecto(sesiones, hoy());
  // Queda fija: terminar la sesión no debe saltar a otra pendiente. La elegida se conserva aparte
  // porque una recién importada puede tardar un instante en llegar.
  if (abierta && abierta.id !== fijadaId) setFijadaId(abierta.id);

  function elegir(id: string) {
    preferencias.guardar(CLAVE, `${hoy()}|${id}`);
    setElegidaId(id);
    setDiaTocado(null);
  }

  // Se mira un día vacío sin soltar la sesión abierta, que puede estar corriendo. Si mientras tanto
  // le llega una rutina, ya no está vacío.
  const diaVacio = sesiones.some((s) => s.plan.fecha === diaTocado) ? null : diaTocado;

  return { abierta, elegir, diaVacio, elegirDiaVacio: setDiaTocado };
}
