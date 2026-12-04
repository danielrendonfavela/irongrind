import { crearRegistro } from '../domain/registro';
import type { Sesion } from '../domain/sesion';
import {
  planSesionSchema,
  sesionSchema,
  validar,
  type ResultadoValidacion,
} from '../esquemas/sesion';

export type SesionNueva = Omit<Sesion, 'id'>;

/**
 * Interpreta lo que se pega en la pantalla de importar: el plan que arma una IA, una sesión con
 * su registro (para traer historial) o una lista de cualquiera de los dos. Todo o nada: si algo
 * falla no se importa ninguna.
 */
export function leerImportacion(texto: string): ResultadoValidacion<SesionNueva[]> {
  const datos = leerJson(texto);
  if (datos === undefined) {
    return { ok: false, errores: ['No es un JSON válido. Copia la respuesta completa de la IA.'] };
  }
  const elementos: unknown[] = Array.isArray(datos) ? datos : [datos];
  const sesiones: SesionNueva[] = [];
  const errores: string[] = [];
  elementos.forEach((elemento, i) => {
    const resultado = leerSesion(elemento);
    if (resultado.ok) sesiones.push(resultado.valor);
    else {
      const prefijo = elementos.length > 1 ? `Sesión ${String(i + 1)}, ` : '';
      errores.push(...resultado.errores.map((e) => prefijo + e));
    }
  });
  if (errores.length > 0) return { ok: false, errores };
  if (sesiones.length === 0) return { ok: false, errores: ['No hay ninguna sesión que importar.'] };
  return { ok: true, valor: sesiones };
}

/** Los chats suelen envolver el JSON en un bloque de código: se quita la envoltura. */
function leerJson(texto: string): unknown {
  const bloque = /```(?:json)?\s*([\s\S]*?)```/i.exec(texto)?.[1];
  try {
    return JSON.parse(bloque ?? texto) as unknown;
  } catch {
    return undefined;
  }
}

function leerSesion(datos: unknown): ResultadoValidacion<SesionNueva> {
  if (typeof datos === 'object' && datos !== null && 'registro' in datos) {
    const completa = validar(sesionSchema, { ...datos, id: 'importada' });
    if (!completa.ok) return completa;
    const { plan, registro } = completa.valor;
    return { ok: true, valor: { plan, registro } };
  }
  const resultado = validar(planSesionSchema, datos);
  if (!resultado.ok) return resultado;
  const plan = resultado.valor;
  return { ok: true, valor: { plan, registro: crearRegistro(plan) } };
}
