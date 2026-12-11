import {
  sesionPorDefecto,
  type Preferencias,
  type Sesion,
  type SesionCrossfit,
} from '@irongrind/core';
import { useState } from 'react';
import { hoy } from '../formato';

const CLAVE = 'sesion';

/** La elección se recuerda solo el mismo día, para no tapar la rutina nueva de otro día. */
function elegidaHoy(preferencias: Preferencias): string | null {
  const [dia, id] = preferencias.leer(CLAVE)?.split('|') ?? [];
  return dia === hoy() ? (id ?? null) : null;
}

export function useSesionAbierta(
  sesiones: Sesion[],
  workouts: SesionCrossfit[],
  preferencias: Preferencias,
) {
  const [elegidaId, setElegidaId] = useState(() => elegidaHoy(preferencias));
  const [fijadaId, setFijadaId] = useState<string | null>(null);
  // La app abre en hoy, haya algo o no; salvo que hoy mismo ya se haya elegido otra sesión.
  const [diaTocado, setDiaTocado] = useState<string | null>(() => (elegidaId ? null : hoy()));
  const buscar = (id: string | null) => sesiones.find((s) => s.id === id);
  const elegida = buscar(elegidaId);
  const abierta = elegida ?? buscar(fijadaId) ?? sesionPorDefecto(sesiones, hoy());
  function elegir(id: string) {
    preferencias.guardar(CLAVE, `${hoy()}|${id}`);
    setElegidaId(id);
    setDiaTocado(null);
  }

  // Se mira un día sin soltar la sesión abierta, que puede estar corriendo: uno vacío o con
  // CrossFit. Si a un día vacío le llega una rutina, se deja de mirar.
  const hayCrossfit = workouts.some((w) => w.fecha === diaTocado);
  const hayGym = sesiones.some((s) => s.plan.fecha === diaTocado);
  const mirado = hayGym && !hayCrossfit ? null : diaTocado;
  const diaAparte = mirado ?? (abierta ? null : hoy());
  // Queda fija: terminar la sesión no debe saltar a otra pendiente. Mientras se mira otro día no
  // se fija nada, para que la rutina de hoy se abra cuando llegue. La elegida se conserva aparte
  // porque una recién importada puede tardar un instante en llegar.
  if (!diaAparte && abierta && abierta.id !== fijadaId) setFijadaId(abierta.id);

  return { abierta, elegir, diaAparte, verDia: setDiaTocado };
}
