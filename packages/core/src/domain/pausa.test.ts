import { describe, expect, it } from 'vitest';
import { sesion } from '../pruebas/fabricas';
import { duracionMin, enPausa, pausar, reanudar, segundosActivos } from './pausa';
import { alternarSerieHecha, empezar, terminar } from './registro';

const a = (hora: string) => new Date(`2026-12-04T${hora}:00.000Z`);
const empezada = empezar(sesion().registro, a('10:00'));

describe('pausa de la sesión', () => {
  it('el rato en pausa no cuenta en la duración', () => {
    const pausada = pausar(empezada, a('10:10'));
    const corriendo = reanudar(pausada, a('10:15'));
    expect(segundosActivos(corriendo, a('10:30'))).toBe(25 * 60);
  });

  it('mientras está en pausa el tiempo no avanza', () => {
    const pausada = pausar(empezada, a('10:10'));
    expect(segundosActivos(pausada, a('10:10'))).toBe(10 * 60);
    expect(segundosActivos(pausada, a('11:00'))).toBe(10 * 60);
  });

  it('suma varias pausas', () => {
    let r = pausar(empezada, a('10:05'));
    r = reanudar(r, a('10:10'));
    r = pausar(r, a('10:20'));
    r = reanudar(r, a('10:22'));
    expect(segundosActivos(r, a('10:30'))).toBe((30 - 5 - 2) * 60);
  });

  it('terminar una sesión en pausa no suma el tiempo pausado', () => {
    const pausada = pausar(empezada, a('10:10'));
    const terminada = terminar(pausada, a('10:40'));
    expect(enPausa(terminada)).toBe(false);
    expect(segundosActivos(terminada, a('12:00'))).toBe(10 * 60);
  });

  it('marcar una serie estando en pausa reanuda solo', () => {
    const pausada = pausar(empezada, a('10:10'));
    const marcada = alternarSerieHecha(pausada, 'a', 1, a('10:15'));
    expect(enPausa(marcada)).toBe(false);
    expect(segundosActivos(marcada, a('10:30'))).toBe(25 * 60);
  });

  it('desmarcar una serie no cambia la pausa', () => {
    const marcada = alternarSerieHecha(empezada, 'a', 1, a('10:02'));
    const pausada = pausar(marcada, a('10:10'));
    expect(enPausa(alternarSerieHecha(pausada, 'a', 1, a('10:12')))).toBe(true);
  });

  it('no se pausa una sesión que no ha empezado ni una que ya terminó', () => {
    const sinEmpezar = sesion().registro;
    expect(pausar(sinEmpezar, a('10:00'))).toBe(sinEmpezar);
    const terminada = terminar(empezada, a('10:30'));
    expect(pausar(terminada, a('10:40'))).toBe(terminada);
  });

  it('pausar dos veces o reanudar sin pausa no cambia nada', () => {
    const pausada = pausar(empezada, a('10:10'));
    expect(pausar(pausada, a('10:12'))).toBe(pausada);
    expect(reanudar(empezada, a('10:12'))).toBe(empezada);
  });

  it('una sesión sin pausas dura lo de siempre', () => {
    expect(segundosActivos(terminar(empezada, a('10:45')), a('12:00'))).toBe(45 * 60);
    expect(segundosActivos(sesion().registro, a('10:45'))).toBe(0);
  });

  it('la duración de una sesión terminada descuenta las pausas y es null si sigue abierta', () => {
    const pausada = reanudar(pausar(empezada, a('10:10')), a('10:20'));
    expect(duracionMin(terminar(pausada, a('10:50')))).toBe(40);
    expect(duracionMin(pausada)).toBeNull();
  });
});
