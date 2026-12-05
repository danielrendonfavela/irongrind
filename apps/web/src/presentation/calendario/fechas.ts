/** Días como "AAAA-MM-DD" y meses como "AAAA-MM": se comparan como texto y no cambian de zona. */

export const MESES_LARGOS = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

const dos = (n: number) => String(n).padStart(2, '0');

/** Mediodía en UTC: sumar días nunca salta ni repite uno por el horario de verano. */
function aFecha(dia: string): Date {
  return new Date(`${dia}T12:00:00Z`);
}

export const mesDe = (dia: string) => dia.slice(0, 7);

function sumarDias(dia: string, cuantos: number): string {
  const fecha = aFecha(dia);
  fecha.setUTCDate(fecha.getUTCDate() + cuantos);
  return fecha.toISOString().slice(0, 10);
}

/** Lunes = 0. */
const diaDeSemana = (dia: string) => (aFecha(dia).getUTCDay() + 6) % 7;

export const lunesDe = (dia: string) => sumarDias(dia, -diaDeSemana(dia));

export const diasDeSemana = (lunes: string) =>
  Array.from({ length: 7 }, (_, i) => sumarDias(lunes, i));

/** Los lunes desde la semana del día más viejo hasta la del más nuevo, sin saltarse ninguno. */
export function semanasEntre(dias: string[]): string[] {
  const ordenados = [...dias].sort();
  const primero = ordenados[0];
  const ultimo = ordenados.at(-1);
  if (!primero || !ultimo) return [];
  const semanas = [lunesDe(primero)];
  const fin = lunesDe(ultimo);
  for (let lunes = semanas[0] ?? fin; lunes < fin;) {
    lunes = sumarDias(lunes, 7);
    semanas.push(lunes);
  }
  return semanas;
}

/** El jueves decide a qué mes pertenece una semana partida entre dos. */
export const mesDeSemana = (lunes: string) => mesDe(sumarDias(lunes, 3));

export function sumarMeses(mes: string, cuantos: number): string {
  const [anio = 0, numero = 1] = mes.split('-').map(Number);
  const total = anio * 12 + numero - 1 + cuantos;
  return `${String(Math.floor(total / 12))}-${dos((total % 12) + 1)}`;
}

/** Las casillas de un mes empezando en lunes; `null` son los huecos antes del día 1. */
export function casillasDelMes(mes: string): (string | null)[] {
  const primero = `${mes}-01`;
  const dias: (string | null)[] = Array.from({ length: diaDeSemana(primero) }, () => null);
  for (let dia = primero; mesDe(dia) === mes; dia = sumarDias(dia, 1)) dias.push(dia);
  return dias;
}
