const DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

const dos = (n: number) => String(n).padStart(2, '0');

function partes(fecha: string): [number, number, number] {
  const [a = 0, m = 1, d = 1] = fecha.split('-').map(Number);
  return [a, m, d];
}

/** "Jue 3 dic" */
export function fechaLarga(fecha: string): string {
  const [a, m, d] = partes(fecha);
  return `${DIAS[new Date(a, m - 1, d).getDay()] ?? ''} ${String(d)} ${MESES[m - 1] ?? ''}`;
}

/** "3 dic" */
export function fechaCorta(fecha: string): string {
  const [, m, d] = partes(fecha);
  return `${String(d)} ${MESES[m - 1] ?? ''}`;
}

/** La fecha local de hoy en AAAA-MM-DD (no la de UTC, que de noche ya es mañana). */
export function hoy(): string {
  const d = new Date();
  return `${String(d.getFullYear())}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
}

/** La fecha de hace tantos días, en AAAA-MM-DD. */
export function haceDias(dias: number): string {
  const [a, m, d] = partes(hoy());
  const antes = new Date(a, m - 1, d - dias);
  return `${String(antes.getFullYear())}-${dos(antes.getMonth() + 1)}-${dos(antes.getDate())}`;
}

/** "2:05", o "1:02:05" pasada la hora. */
export function reloj(segundos: number): string {
  const s = Math.max(0, Math.round(segundos));
  const horas = Math.floor(s / 3600);
  const minutos = Math.floor((s % 3600) / 60);
  const resto = dos(s % 60);
  return horas ? `${String(horas)}:${dos(minutos)}:${resto}` : `${String(minutos)}:${resto}`;
}
