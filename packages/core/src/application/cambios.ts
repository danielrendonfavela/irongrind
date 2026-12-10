import { ajustarPlan } from '../domain/ajustar';
import { crearRegistro, sinAnotaciones } from '../domain/registro';
import type { Sesion } from '../domain/sesion';
import {
  planSesionSchema,
  sesionSchema,
  validar,
  type ResultadoValidacion,
} from '../esquemas/sesion';
import type { Archivo, ArchivoSesiones } from './puertos';

/*
 * Cambios que puede pedir una IA. Todo lo que modifica o borra una sesión existente guarda antes
 * un respaldo.
 */

type Resultado = ResultadoValidacion<{ id: string }>;

const listo = (id: string): Resultado => ({ ok: true, valor: { id } });
const fallo = (error: string): Resultado => ({ ok: false, errores: [error] });
const noExiste = (id: string) => fallo(`No existe la sesión "${id}".`);

export async function crearRutina(archivo: ArchivoSesiones, datos: unknown): Promise<Resultado> {
  const plan = validar(planSesionSchema, datos);
  if (!plan.ok) return plan;
  const registro = crearRegistro(plan.valor);
  return listo(await archivo.crear({ plan: plan.valor, registro }));
}

/** Reemplaza el plan de una sesión en la que el usuario todavía no ha anotado nada. */
export async function editarRutina(
  archivo: ArchivoSesiones,
  id: string,
  datos: unknown,
): Promise<Resultado> {
  const actual = await archivo.obtener(id);
  if (!actual) return noExiste(id);
  if (!sinAnotaciones(actual.plan, actual.registro)) {
    return fallo(
      'El usuario ya anotó algo en esta sesión, así que su plan no se puede reemplazar. ' +
        'Para ajustarla hace falta ajustar_sesion_anotada, que pide permiso.',
    );
  }
  const plan = validar(planSesionSchema, datos);
  if (!plan.ok) return plan;
  await archivo.respaldar(actual, 'antes de editar la rutina');
  await archivo.escribir({ id, plan: plan.valor, registro: crearRegistro(plan.valor) });
  return listo(id);
}

/** Cambia el plan de una sesión con anotaciones. La IA debe pedir permiso antes. */
export async function ajustarSesion(
  archivo: ArchivoSesiones,
  id: string,
  datos: unknown,
): Promise<ResultadoValidacion<{ id: string; perdidos: string[] }>> {
  const actual = await archivo.obtener(id);
  if (!actual) return { ok: false, errores: [`No existe la sesión "${id}".`] };
  const plan = validar(planSesionSchema, datos);
  if (!plan.ok) return plan;
  const { registro, perdidos } = ajustarPlan(actual, plan.valor);
  await archivo.respaldar(actual, 'antes de ajustar la sesión');
  await archivo.escribir({ id, plan: plan.valor, registro });
  return { ok: true, valor: { id, perdidos } };
}

/** Cambia lo que el usuario registró. La IA debe pedirle permiso antes. */
export async function corregirRegistro(
  archivo: ArchivoSesiones,
  id: string,
  registro: unknown,
): Promise<Resultado> {
  const actual = await archivo.obtener(id);
  if (!actual) return noExiste(id);
  const corregida = validar<Sesion>(sesionSchema, { id, plan: actual.plan, registro });
  if (!corregida.ok) return corregida;
  await archivo.respaldar(actual, 'antes de corregir el registro');
  await archivo.escribir(corregida.valor);
  return listo(id);
}

export async function borrarSesion<T extends { id: string }>(
  archivo: Archivo<T>,
  id: string,
): Promise<Resultado> {
  const actual = await archivo.obtener(id);
  if (!actual) return noExiste(id);
  await archivo.respaldar(actual, 'antes de borrar');
  await archivo.borrar(id);
  return listo(id);
}

export async function restaurarRespaldo<T extends { id: string }>(
  archivo: Archivo<T>,
  respaldoId: string,
): Promise<Resultado> {
  const respaldo = (await archivo.respaldos()).find((r) => r.id === respaldoId);
  if (!respaldo) return fallo(`No existe el respaldo "${respaldoId}".`);
  const actual = await archivo.obtener(respaldo.sesion.id);
  if (actual) await archivo.respaldar(actual, 'antes de restaurar otro respaldo');
  await archivo.escribir(respaldo.sesion);
  return listo(respaldo.sesion.id);
}
