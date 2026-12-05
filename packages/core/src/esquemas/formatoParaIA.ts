import type { PlanSesion } from '../domain/sesion';

/** Ejemplo que cubre todos los campos; una prueba verifica que siga siendo válido. */
export const PLAN_DE_EJEMPLO: PlanSesion = {
  fecha: '2026-01-15',
  titulo: 'Bisagra y jalón vertical',
  objetivo: 'Todo a RIR 3, nada al fallo.',
  duracionEstimadaMin: 50,
  calentamiento: ['5 min de bici suave', 'Movilidad de cadera y hombros'],
  ejercicios: [
    {
      id: 'a',
      bloque: 'A',
      nombre: 'Peso muerto rumano con mancuernas',
      patron: 'Bisagra de cadera',
      alternativa: 'Peso muerto rumano con barra',
      indicaciones: 'Cadera atrás, espalda neutra.',
      medida: 'reps',
      unidad: 'lb',
      porMano: true,
      porLado: false,
      descansoSeg: 120,
      rirObjetivo: '3',
      tempo: '3 s bajando',
      cargaTexto: '40–50 lb por mano',
      series: [
        { aproximacion: true, peso: 20, cantidad: 8 },
        { aproximacion: false, peso: 40, cantidad: 10 },
        { aproximacion: false, peso: 45, cantidad: 10 },
      ],
    },
    {
      id: 'b',
      bloque: 'B',
      nombre: 'Farmer carry',
      medida: 'metros',
      unidad: 'lb',
      porMano: true,
      porLado: false,
      descansoSeg: 60,
      series: [{ aproximacion: false, peso: null, cantidad: 30 }],
    },
  ],
  cierre: ['Estiramiento de femoral'],
};

/** Lo que se le pega a una IA para que sus rutinas se puedan importar. */
export function instruccionesParaIA(): string {
  return `Cuando te pida una rutina para la app IronGrind, responde con un solo bloque JSON con esta forma exacta.

Reglas:
- "fecha" en formato AAAA-MM-DD.
- "id" distinto para cada ejercicio; "bloque" es la letra de orden (A, B, C…).
- "medida": "reps", "segundos" o "metros". "cantidad" se cuenta en esa medida.
- "unidad": "lb" o "kg". "peso": número en esa unidad, 0 para peso corporal, o null si depende de la máquina.
- "porMano": el peso es de cada mancuerna. "porLado": la cantidad es por cada lado.
- "aproximacion": true en las series de calentamiento del ejercicio. Cada ejercicio necesita al menos una serie efectiva.
- Usa siempre el mismo nombre para el mismo ejercicio, para que la app muestre lo que hice la última vez.
- Son opcionales (omítelos en vez de mandarlos vacíos): objetivo, duracionEstimadaMin, patron, alternativa, indicaciones, rirObjetivo, tempo, cargaTexto.

Ejemplo:
\`\`\`json
${JSON.stringify(PLAN_DE_EJEMPLO, null, 2)}
\`\`\``;
}
