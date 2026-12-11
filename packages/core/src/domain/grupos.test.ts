import { describe, expect, it } from 'vitest';
import { grupoDe } from './grupos';

describe('grupo de un levantamiento', () => {
  it.each([
    ['Power clean and jerk', 'olimpicos'],
    ['Back squat', 'sentadillas'],
    ['Leg press', 'sentadillas'],
    ['Prensa', 'sentadillas'],
    ['Bench press', 'press'],
    ['Press de pecho en máquina', 'press'],
    ['Peso muerto rumano con mancuernas', 'jalones'],
    ['Bent over row', 'jalones'],
    ['Jalón al pecho', 'jalones'],
    ['Pallof press', 'otros'],
    ['Curl', 'otros'],
  ])('%s va en %s', (nombre, grupo) => {
    expect(grupoDe(nombre)).toBe(grupo);
  });
});
