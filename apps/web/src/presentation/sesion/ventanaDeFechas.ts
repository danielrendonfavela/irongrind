interface ConFecha {
  id: string;
  plan: { fecha: string };
}

/**
 * Las rutinas que caben en la tira, de la más vieja a la más nueva: las más recientes, salvo que la
 * abierta sea anterior a ellas; entonces la tira empieza en la abierta.
 */
export function ventanaDeFechas<T extends ConFecha>(
  sesiones: T[],
  abiertaId: string,
  caben: number,
): T[] {
  const ordenadas = [...sesiones].sort((a, b) => a.plan.fecha.localeCompare(b.plan.fecha));
  const abierta = ordenadas.findIndex((s) => s.id === abiertaId);
  const ultimas = Math.max(0, ordenadas.length - caben);
  const desde = abierta < 0 ? ultimas : Math.min(abierta, ultimas);
  return ordenadas.slice(desde, desde + caben);
}
