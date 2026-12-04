import { crearRegistro } from '../domain/registro';
import { planSesionSchema, validar } from '../esquemas/sesion';
import type { SesionRepository } from './puertos';

export type ResultadoImportacion = { ok: true; id: string } | { ok: false; errores: string[] };

/**
 * Crea una sesión a partir del plan que arma una IA (JSON pegado o herramienta del servidor MCP).
 * Si el plan no es válido no se guarda nada y se devuelven los errores para corregirlo.
 */
export async function importarSesion(
  datos: unknown,
  repositorio: Pick<SesionRepository, 'crear'>,
): Promise<ResultadoImportacion> {
  const validacion = validar(planSesionSchema, datos);
  if (!validacion.ok) return validacion;
  const plan = validacion.valor;
  const { id, confirmada } = repositorio.crear({ plan, registro: crearRegistro(plan) });
  await confirmada;
  return { ok: true, id };
}
