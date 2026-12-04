import type { PlanSesion, Sesion } from '@irongrind/core';

export function yaExiste(plan: PlanSesion, existentes: Sesion[]): boolean {
  return existentes.some((s) => s.plan.fecha === plan.fecha && s.plan.titulo === plan.titulo);
}
