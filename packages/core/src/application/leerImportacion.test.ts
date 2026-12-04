import { describe, expect, it } from 'vitest';
import { alternarSerieHecha } from '../domain/registro';
import { plan, sesion } from '../pruebas/fabricas';
import { leerImportacion } from './leerImportacion';

describe('leerImportacion', () => {
  it('lee un plan y le crea el registro en blanco', () => {
    const r = leerImportacion(JSON.stringify(plan()));
    expect(r.ok && r.valor).toHaveLength(1);
    expect(r.ok && r.valor[0]?.registro.ejercicios.a?.series).toHaveLength(3);
  });

  it('acepta el JSON envuelto en un bloque de código con texto alrededor', () => {
    const respuesta = `Aquí está tu rutina:\n\`\`\`json\n${JSON.stringify(plan())}\n\`\`\`\n¡Éxito!`;
    expect(leerImportacion(respuesta).ok).toBe(true);
  });

  it('conserva el registro de una sesión con historial y descarta su id', () => {
    const original = sesion('viejo');
    const conSerie = {
      ...original,
      registro: alternarSerieHecha(original.registro, 'a', 1, new Date('2026-12-04T01:00:00Z')),
    };
    const r = leerImportacion(JSON.stringify([conSerie]));
    expect(r.ok && r.valor[0]).toEqual({ plan: conSerie.plan, registro: conSerie.registro });
  });

  it('si una de la lista falla no importa ninguna y dice cuál', () => {
    const r = leerImportacion(JSON.stringify([plan(), { ...plan(), fecha: 'mañana' }]));
    expect(!r.ok && r.errores).toEqual([
      'Sesión 2, fecha: La fecha debe tener el formato AAAA-MM-DD',
    ]);
  });

  it('explica cuando el texto no es JSON o la lista está vacía', () => {
    expect(leerImportacion('hazme una rutina').ok).toBe(false);
    expect(leerImportacion('[]').ok).toBe(false);
  });
});

describe('mensajes de error', () => {
  it('salen en español, también los que genera la validación', () => {
    const r = leerImportacion('{"fecha":"2026-01-15","titulo":"x"}');
    const errores = r.ok ? '' : r.errores.join(' ');
    expect(errores).toContain('ejercicios:');
    expect(errores).not.toMatch(/Invalid|expected|received/);
  });
});
