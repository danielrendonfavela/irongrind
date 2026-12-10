import { describe, expect, it } from 'vitest';
import { documentoDeMarca, marcaDesdeDocumento } from './marca';

const marca = {
  nombre: 'Deadlift',
  fecha: '2026-12-10',
  peso: 315,
  unidad: 'lb' as const,
  reps: 3,
};

describe('marca guardada', () => {
  it('se lee igual que se guardó', () => {
    expect(marcaDesdeDocumento('m1', documentoDeMarca(marca))).toEqual({
      ok: true,
      valor: { id: 'm1', ...marca },
    });
  });

  it('no acepta otra versión ni datos imposibles', () => {
    expect(marcaDesdeDocumento('m1', { ...marca, schemaVersion: 2 }).ok).toBe(false);
    expect(marcaDesdeDocumento('m1', { ...documentoDeMarca(marca), reps: 0 }).ok).toBe(false);
  });
});
