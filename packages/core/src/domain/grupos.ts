import { claveEjercicio } from './historial';

export type Grupo = 'olimpicos' | 'sentadillas' | 'press' | 'jalones' | 'otros';

/**
 * Por palabras del nombre, en inglés (box) y en español (rutinas de gym). El orden importa: una
 * prensa de pierna es de pierna aunque diga "press", y un Pallof press no es un press.
 */
const REGLAS: [Grupo, RegExp][] = [
  ['otros', /pallof|leg curl|leg extension|calf|femoral|pantorrilla/],
  ['olimpicos', /snatch|clean|jerk|arranque|cargada|envion/],
  [
    'sentadillas',
    /squat|sentadilla|lunge|zancada|desplante|leg press|prensa|thruster|wall ball|step.?up/,
  ],
  ['press', /press|push.?up|dip|fondos|lagartija|shoulder to overhead/],
  ['jalones', /deadlift|peso muerto|\brow\b|remo|pull|jalon|dominada|good morning/],
];

export function grupoDe(nombre: string): Grupo {
  const clave = claveEjercicio(nombre);
  return REGLAS.find(([, palabras]) => palabras.test(clave))?.[0] ?? 'otros';
}
