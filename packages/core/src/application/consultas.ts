import { calcularEstadisticas } from '../domain/estadisticas';
import { duracionMin } from '../domain/pausa';
import { claveEjercicio, type SerieAnterior } from '../domain/historial';
import { estadoDeSesion, nombreEnUso, type EstadoSesion, type Medida } from '../domain/sesion';
import type { ArchivoSesiones } from './puertos';

export interface ResumenSesion {
  id: string;
  fecha: string;
  titulo: string;
  estado: EstadoSesion;
  /** Sin contar las pausas. `null` si la sesión no ha terminado. */
  duracionMin: number | null;
  seriesHechas: number;
  seriesTotales: number;
  volumenLb: number;
}

/** Todas las sesiones, de la más reciente a la más antigua. */
export async function resumirSesiones(archivo: ArchivoSesiones): Promise<ResumenSesion[]> {
  const sesiones = await archivo.listar();
  return sesiones
    .sort((a, b) => b.plan.fecha.localeCompare(a.plan.fecha))
    .map((s) => {
      const { hechas, totales, volumen } = calcularEstadisticas(s, 'lb');
      return {
        id: s.id,
        fecha: s.plan.fecha,
        titulo: s.plan.titulo,
        estado: estadoDeSesion(s.registro),
        duracionMin: duracionMin(s.registro),
        seriesHechas: hechas,
        seriesTotales: totales,
        volumenLb: volumen,
      };
    });
}

export interface VezAnterior {
  sesionId: string;
  fecha: string;
  medida: Medida;
  series: SerieAnterior[];
  nota: string;
}

/** Cada vez que se hizo el ejercicio (por nombre, sin importar acentos), la más reciente primero. */
export async function historialEjercicio(
  archivo: ArchivoSesiones,
  nombre: string,
): Promise<VezAnterior[]> {
  const clave = claveEjercicio(nombre);
  const veces: VezAnterior[] = [];
  for (const sesion of await archivo.listar()) {
    for (const ejercicio of sesion.plan.ejercicios) {
      const registro = sesion.registro.ejercicios[ejercicio.id];
      if (!registro || claveEjercicio(nombreEnUso(ejercicio, registro)) !== clave) continue;
      const series = registro.series
        .filter((s) => s.hecha && !s.aproximacion)
        .map(({ peso, unidad, cantidad, rir }) => ({ peso, unidad, cantidad, rir }));
      if (series.length === 0) continue;
      const { id: sesionId, plan } = sesion;
      const { medida } = ejercicio;
      veces.push({ sesionId, fecha: plan.fecha, medida, series, nota: registro.nota });
    }
  }
  return veces.sort((a, b) => b.fecha.localeCompare(a.fecha));
}
