import { describe, expect, it } from 'vitest';
import { textoUltimaVez } from './textos';

describe('textoUltimaVez', () => {
  it('muestra peso en la unidad elegida, cantidad y RIR', () => {
    const ultima = {
      fecha: '2026-01-08',
      medida: 'reps' as const,
      series: [
        { peso: 45, unidad: 'lb' as const, cantidad: 10, rir: 4 as const },
        { peso: null, unidad: 'lb' as const, cantidad: 8, rir: null },
      ],
    };
    expect(textoUltimaVez(ultima, 'kg')).toBe('Última vez (8 ene): 20.4×10 @4+ · 8');
  });

  it('indica la medida cuando no son repeticiones', () => {
    const ultima = {
      fecha: '2026-01-08',
      medida: 'metros' as const,
      series: [{ peso: 50, unidad: 'lb' as const, cantidad: 30, rir: null }],
    };
    expect(textoUltimaVez(ultima, 'lb')).toBe('Última vez (8 ene): 50×30 m');
  });
});
