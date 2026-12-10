import { medidaDe, type EjercicioBorrador, type RutinaBorrador } from '../domain/armarRutina';
import { nombreDeCatalogo } from '../domain/catalogo';
import { crearRegistro } from '../domain/registro';
import type { PlanSesion, RegistroSesion } from '../domain/sesion';
import { pesoParaMostrar } from '../domain/unidades';
import { planSesionSchema, validar, type ResultadoValidacion } from '../esquemas/sesion';
import type { SesionNueva } from './leerImportacion';

const letra = (i: number) => String.fromCharCode(65 + i);

/** Un ejercicio recién agregado que nadie llenó: se ignora en vez de estorbar. */
const intacto = (e: EjercicioBorrador) =>
  !e.nombre.trim() && e.series.every((s) => s.peso === null && s.cantidad === null);

function queFalta(ejercicios: EjercicioBorrador[]): string[] {
  if (ejercicios.every(intacto)) return ['Agrega al menos un ejercicio.'];
  return ejercicios.flatMap((e, i) => {
    if (intacto(e)) return [];
    if (!e.nombre.trim()) return [`Al ejercicio ${letra(i)} le falta el nombre.`];
    const incompleta = e.series.some((s) => !s.cantidad);
    const como = { reps: 'las reps', segundos: 'los segundos', metros: 'los metros' };
    return incompleta ? [`En ${e.nombre.trim()} faltan ${como[medidaDe(e.nombre)]}.`] : [];
  });
}

function planDe(rutina: RutinaBorrador, ejercicios: EjercicioBorrador[]): PlanSesion {
  return {
    fecha: rutina.fecha,
    titulo: rutina.titulo.trim() || 'Rutina de gym',
    calentamiento: [],
    cierre: [],
    ejercicios: ejercicios.map((e, i) => ({
      id: letra(i).toLowerCase(),
      bloque: letra(i),
      nombre: nombreDeCatalogo(e.nombre.trim()),
      medida: medidaDe(e.nombre),
      unidad: e.unidad,
      porMano: false,
      porLado: false,
      descansoSeg: e.descansoSeg,
      series: e.series.map((s) => ({
        aproximacion: s.aproximacion,
        peso: s.peso === null ? null : pesoParaMostrar(s.peso, s.unidad, e.unidad),
        cantidad: s.cantidad ?? 0,
      })),
    })),
  };
}

/** El plan no tiene RIR por serie: lo que se puso al armarla queda ya anotado en el registro. */
function conRir(registro: RegistroSesion, ejercicios: EjercicioBorrador[]): RegistroSesion {
  const anotados = Object.entries(registro.ejercicios).map(([id, e], i) => [
    id,
    {
      ...e,
      series: e.series.map((s, j) => ({ ...s, rir: ejercicios[i]?.series[j]?.rir ?? null })),
    },
  ]);
  return { ...registro, ejercicios: Object.fromEntries(anotados) as RegistroSesion['ejercicios'] };
}

export function sesionDesdeBorrador(rutina: RutinaBorrador): ResultadoValidacion<SesionNueva> {
  const faltas = queFalta(rutina.ejercicios);
  if (faltas.length > 0) return { ok: false, errores: faltas };
  const ejercicios = rutina.ejercicios.filter((e) => !intacto(e));
  const leido = validar(planSesionSchema, planDe(rutina, ejercicios));
  if (!leido.ok) return leido;
  const registro = conRir(crearRegistro(leido.valor), ejercicios);
  return { ok: true, valor: { plan: leido.valor, registro } };
}
