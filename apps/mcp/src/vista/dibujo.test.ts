import { describe, expect, it } from 'vitest';
import { dibujar } from './dibujo';

const dia = (fecha: string, maximo: number) => ({
  fecha,
  maximo,
  series: [{ peso: maximo, reps: 8 }],
});

describe('gráfica de un ejercicio', () => {
  it('dice cuánto subió desde el primer día', () => {
    const html = dibujar({
      nombre: 'Press',
      porMano: true,
      dias: [dia('2026-11-22', 45), dia('2026-12-06', 50)],
    });
    expect(html).toContain('+5 lb desde el 22 nov');
    expect(html).toContain('por mano');
  });

  it('con un solo día no inventa un cambio', () => {
    const html = dibujar({ nombre: 'Press', porMano: false, dias: [dia('2026-12-06', 50)] });
    expect(html).not.toContain('desde');
  });

  it('pone el año cuando el primer día es de otro', () => {
    const dias = [dia('2025-11-22', 45), dia('2026-12-06', 50)];
    expect(dibujar({ nombre: 'Press', porMano: false, dias })).toContain('22 nov 2025');
  });

  it('no encima los números de dos días muy juntos', () => {
    const dias = [dia('2026-09-01', 135), dia('2026-12-05', 180), dia('2026-12-06', 185)];
    const html = dibujar({ nombre: 'Press', porMano: false, dias });
    expect(html).not.toContain('>180</text>');
    expect(html).toContain('>185</text>');
  });

  it('no deja que un nombre meta HTML', () => {
    const nombre = '<img src=x onerror=alert(1)>';
    const html = dibujar({ nombre, porMano: false, dias: [dia('2026-12-06', 50)] });
    expect(html).not.toContain('<img');
  });
});
