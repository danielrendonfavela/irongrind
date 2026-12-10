import { nombreDeCatalogo } from '../domain/catalogo';
import type { EjercicioCrossfit, Movimiento, SesionCrossfit } from '../domain/crossfit';
import { otrasVeces, type OtraVez } from '../domain/repetidos';
import { crossfitSchema } from '../esquemas/crossfit';
import { validar, type ResultadoValidacion } from '../esquemas/sesion';
import type { ArchivoCrossfit } from './puertos';

/* Workouts de CrossFit. Casi todo lo pide una IA. Borrar y restaurar son los mismos que en el gym. */

type Datos = Omit<SesionCrossfit, 'id'>;
/** Con las otras veces que se hizo, para que la IA pueda comparar. */
type Guardado = ResultadoValidacion<{ id: string; otrasVeces: OtraVez[] }>;

function conNombresDeCatalogo(datos: Datos): Datos {
  const normalizar = <M extends Movimiento>(m: M): M => ({
    ...m,
    nombre: nombreDeCatalogo(m.nombre),
  });
  const ejercicio = (e: EjercicioCrossfit): EjercicioCrossfit => ({
    ...normalizar(e),
    ...(e.escalado ? { escalado: e.escalado.map(normalizar) } : {}),
  });
  return {
    ...datos,
    bloques: datos.bloques.map((b) => ({
      ...b,
      buyIn: b.buyIn.map(ejercicio),
      ejercicios: b.ejercicios.map(ejercicio),
      buyOut: b.buyOut.map(ejercicio),
    })),
  };
}

/** Valida un workout y escribe los nombres como están en el catálogo, venga de la IA o de la app. */
export function prepararCrossfit(datos: unknown): ResultadoValidacion<Datos> {
  const leido = validar(crossfitSchema, datos);
  return leido.ok ? { ok: true, valor: conNombresDeCatalogo(leido.valor) } : leido;
}

export async function crearCrossfit(archivo: ArchivoCrossfit, datos: unknown): Promise<Guardado> {
  const leido = prepararCrossfit(datos);
  if (!leido.ok) return leido;
  const sesion = leido.valor;
  const anteriores = await archivo.listar();
  const id = await archivo.crear(sesion);
  return { ok: true, valor: { id, otrasVeces: otrasVeces(anteriores, { ...sesion, id }) } };
}

/** Reemplaza un workout ya guardado. La IA debe pedir permiso antes. */
export async function corregirCrossfit(
  archivo: ArchivoCrossfit,
  id: string,
  datos: unknown,
): Promise<Guardado> {
  const actual = await archivo.obtener(id);
  if (!actual) return { ok: false, errores: [`No existe la sesión "${id}".`] };
  const leido = prepararCrossfit(datos);
  if (!leido.ok) return leido;
  const sesion = { ...leido.valor, id };
  await archivo.respaldar(actual, 'antes de corregir el workout');
  await archivo.escribir(sesion);
  return { ok: true, valor: { id, otrasVeces: otrasVeces(await archivo.listar(), sesion) } };
}

/** Todos los workouts, del más reciente al más antiguo. */
export async function listarCrossfit(archivo: ArchivoCrossfit): Promise<SesionCrossfit[]> {
  return (await archivo.listar()).sort((a, b) => b.fecha.localeCompare(a.fecha));
}

export async function verCrossfit(
  archivo: ArchivoCrossfit,
  id: string,
): Promise<(SesionCrossfit & { otrasVeces: OtraVez[] }) | null> {
  const sesiones = await archivo.listar();
  const sesion = sesiones.find((s) => s.id === id);
  return sesion ? { ...sesion, otrasVeces: otrasVeces(sesiones, sesion) } : null;
}
