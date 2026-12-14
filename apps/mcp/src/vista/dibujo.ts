import type { GraficaDeEjercicio } from '@irongrind/core';

type Dia = GraficaDeEjercicio['dias'][number];

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const DIAS_EN_LISTA = 4;
/** Con más puntos, los números sobre cada uno se enciman. */
const PUNTOS_CON_NUMERO = 5;
/** Ancho que ocupa un número en el dibujo. */
const SEPARACION_DE_NUMEROS = 30;

/** "2026-11-22" → "22 nov"; con el año si no es el de `referencia`. */
function fechaCorta(fecha: string, referencia: string): string {
  const [ano, mes, dia] = fecha.split('-').map(Number);
  const corta = `${String(dia)} ${MESES[(mes ?? 1) - 1] ?? ''}`;
  return referencia.startsWith(`${String(ano)}-`) ? corta : `${corta} ${String(ano)}`;
}

export function escapar(texto: string): string {
  return texto.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

/** Posición entre `desde` y `hasta`; al centro si no hay rango que repartir. */
function escala(v: number, [min, max]: [number, number], desde: number, hasta: number): number {
  if (min === max) return (desde + hasta) / 2;
  return Math.round(desde + ((v - min) / (max - min)) * (hasta - desde));
}

function linea(dias: Dia[]): string {
  const tiempos = dias.map((d) => Date.parse(d.fecha));
  const pesos = dias.map((d) => d.maximo);
  const rangoX: [number, number] = [Math.min(...tiempos), Math.max(...tiempos)];
  const rangoY: [number, number] = [Math.min(...pesos), Math.max(...pesos)];
  const puntos = dias.map((d) => ({
    ...d,
    x: escala(Date.parse(d.fecha), rangoX, 40, 280),
    y: escala(d.maximo, rangoY, 86, 34),
  }));
  const esExtremo = (i: number) => i === 0 || i === puntos.length - 1;
  const hoy = dias.at(-1)?.fecha ?? '';
  const finX = puntos.at(-1)?.x ?? 0;
  let ultimoX = -SEPARACION_DE_NUMEROS;
  const marcas = puntos.map(({ x, y, maximo, fecha }, i) => {
    const cabe = x - ultimoX >= SEPARACION_DE_NUMEROS && finX - x >= SEPARACION_DE_NUMEROS;
    // El último día siempre lleva su número; los demás solo si no se enciman.
    const numero =
      i === puntos.length - 1 || (cabe && (puntos.length <= PUNTOS_CON_NUMERO || i === 0));
    if (numero) ultimoX = x;
    return [
      `<circle cx="${String(x)}" cy="${String(y)}" r="5"/>`,
      numero ? `<text x="${String(x)}" y="${String(y - 12)}">${String(maximo)}</text>` : '',
      esExtremo(i)
        ? `<text class="fecha" x="${String(x)}" y="120">${fechaCorta(fecha, hoy)}</text>`
        : '',
    ].join('');
  });
  const trazo = puntos.map((p) => `${String(p.x)},${String(p.y)}`).join(' ');
  return `<svg viewBox="0 0 320 130" aria-hidden="true">
    <line x1="20" y1="102" x2="300" y2="102"/>
    <polyline points="${trazo}"/>${marcas.join('')}
  </svg>`;
}

function cambio(primero: Dia, ultimo: Dia): string {
  if (primero === ultimo) return '';
  const delta = Math.round((ultimo.maximo - primero.maximo) * 10) / 10;
  const signo = delta > 0 ? '+' : '';
  const texto = delta === 0 ? 'igual que' : `${signo}${String(delta)} lb desde`;
  return `<span class="${delta > 0 ? 'subio' : ''}">${texto} el ${fechaCorta(primero.fecha, ultimo.fecha)}</span>`;
}

function lista(dias: Dia[]): string {
  const hoy = dias.at(-1)?.fecha ?? '';
  const filas = [...dias].reverse().slice(0, DIAS_EN_LISTA);
  return filas
    .map((d) => {
      const series = d.series.map((s) => `${String(s.peso)}×${String(s.reps)}`).join(', ');
      return `<li><span>${fechaCorta(d.fecha, hoy)}</span><span>${series}</span></li>`;
    })
    .join('');
}

export function dibujar({ nombre, porMano, dias }: GraficaDeEjercicio): string {
  const [primero] = dias;
  const ultimo = dias.at(-1);
  if (!primero || !ultimo) return '';
  return `<h1>${escapar(nombre)}</h1>
    <p class="peso"><strong>${String(ultimo.maximo)} lb</strong> ${cambio(primero, ultimo)}</p>
    <p>Serie más pesada${porMano ? ', por mano' : ''}</p>
    ${linea(dias)}
    <ul>${lista(dias)}</ul>`;
}
