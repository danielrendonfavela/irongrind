import { claveEjercicio } from '../domain/historial';
import { nombreDeCatalogo } from '../domain/catalogo';
import { esDescanso, fueEscalado } from '../domain/crossfit';
import { mejorMarca } from '../domain/marcasWod';
import {
  lifts,
  MAXIMO_DE_REPS,
  maximoDe,
  porDia,
  progreso,
  type DiaDeSeries,
  type Lift,
  type MarcaAMano,
} from '../domain/records';
import { wods } from '../domain/wods';
import { marcaSchema } from '../esquemas/marca';
import { validar, type ResultadoValidacion } from '../esquemas/sesion';
import type { ArchivoMarcas, ArchivosDeUsuario } from './puertos';

/*
 * Récords personales (PRs) para la IA. Se calculan al leer, como en la pestaña PRs. Lo único que
 * se guarda son las marcas anotadas a mano (ADR 0013).
 */

type Datos = Omit<MarcaAMano, 'id'>;
type Resultado = ResultadoValidacion<{ id: string }>;

/** Valida una marca y escribe el levantamiento como está en el catálogo, igual que la app. */
function prepararMarca(datos: unknown): ResultadoValidacion<Datos> {
  const leido = validar(marcaSchema, datos);
  if (!leido.ok) return leido;
  // Con más reps no sale un máximo: la marca no se vería en ningún lado.
  if (leido.valor.reps > MAXIMO_DE_REPS) {
    return { ok: false, errores: [`reps: un PR es de ${String(MAXIMO_DE_REPS)} reps o menos.`] };
  }
  return { ok: true, valor: { ...leido.valor, nombre: nombreDeCatalogo(leido.valor.nombre) } };
}

export async function anotarMarca(archivo: ArchivoMarcas, datos: unknown): Promise<Resultado> {
  const leido = prepararMarca(datos);
  if (!leido.ok) return leido;
  return { ok: true, valor: { id: await archivo.crear(leido.valor) } };
}

/** Reemplaza una marca anotada a mano. La IA debe pedir permiso antes. */
export async function corregirMarca(
  archivo: ArchivoMarcas,
  id: string,
  datos: unknown,
): Promise<Resultado> {
  const actual = await archivo.obtener(id);
  if (!actual) {
    return {
      ok: false,
      errores: [`No existe el PR anotado a mano "${id}". Los demás se corrigen en su sesión.`],
    };
  }
  const leido = prepararMarca(datos);
  if (!leido.ok) return leido;
  await archivo.respaldar(actual, 'antes de corregir el PR');
  await archivo.escribir({ ...leido.valor, id });
  return { ok: true, valor: { id } };
}

async function leer({ sesiones, crossfit, marcas }: ArchivosDeUsuario) {
  const [gym, box, aMano] = await Promise.all([
    sesiones.listar(),
    crossfit.listar(),
    marcas.listar(),
  ]);
  return { todos: lifts(gym, box, aMano), box, aMano };
}

/** Las marcas a mano de un levantamiento tal como se guardaron, con su unidad. */
const anotadasEn = (lift: Lift, aMano: MarcaAMano[]) =>
  aMano.filter((m) => lift.marcas.some((marca) => marca.aMano === m.id));

/** El máximo de cada levantamiento y la mejor vez de cada WOD. */
export async function listarRecords(fuentes: ArchivosDeUsuario) {
  const { todos, box, aMano } = await leer(fuentes);
  return {
    lifts: todos.map((lift) => ({
      nombre: lift.nombre,
      porMano: lift.porMano,
      maximoLb: maximoDe(lift.marcas),
      anotadasAMano: anotadasEn(lift, aMano),
    })),
    wods: wods(box).map((wod) => {
      const mejor = mejorMarca(wod);
      const [ultimo] = wod.intentos;
      return {
        nombre: wod.nombre,
        ejercicios: ultimo.bloque.ejercicios.filter((e) => !esDescanso(e)).map((e) => e.nombre),
        veces: wod.intentos.length,
        mejor: mejor && {
          sesionId: mejor.intento.sesion.id,
          fecha: mejor.intento.sesion.fecha,
          bloque: mejor.intento.posicion,
          escalado: fueEscalado(mejor.intento.bloque),
          resultado: mejor.intento.bloque.resultado,
          mejora: mejor.mejora,
        },
      };
    }),
  };
}

async function buscarLift(fuentes: ArchivosDeUsuario, nombre: string) {
  const { todos, aMano } = await leer(fuentes);
  const clave = claveEjercicio(nombreDeCatalogo(nombre));
  return { lift: todos.find((l) => l.clave === clave), aMano };
}

/** Todas las series con peso de un levantamiento y cómo subió su máximo. `null` si no hay. */
export async function verRecord(fuentes: ArchivosDeUsuario, nombre: string) {
  const { lift, aMano } = await buscarLift(fuentes, nombre);
  if (!lift) return null;
  return {
    nombre: lift.nombre,
    porMano: lift.porMano,
    maximoLb: maximoDe(lift.marcas),
    progresoLb: progreso(lift.marcas),
    seriesLb: [...lift.marcas].sort((a, b) => b.fecha.localeCompare(a.fecha)),
    anotadasAMano: anotadasEn(lift, aMano),
  };
}

export interface GraficaDeEjercicio {
  nombre: string;
  porMano: boolean;
  dias: DiaDeSeries[];
}

/** Lo que dibuja la gráfica de un levantamiento, en libras. `null` si no hay series con peso. */
export async function graficaDeEjercicio(
  fuentes: ArchivosDeUsuario,
  nombre: string,
): Promise<GraficaDeEjercicio | null> {
  const { lift } = await buscarLift(fuentes, nombre);
  return lift ? { nombre: lift.nombre, porMano: lift.porMano, dias: porDia(lift.marcas) } : null;
}
