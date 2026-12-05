import { describe, expect, it } from 'vitest';
import { leerImportacion } from '../application/leerImportacion';
import { instruccionesParaIA, PLAN_DE_EJEMPLO } from './formatoParaIA';

describe('instrucciones para la IA', () => {
  it('lo que se le enseña a la IA se puede importar tal cual', () => {
    const r = leerImportacion(instruccionesParaIA());
    expect(r.ok && r.valor[0]?.plan).toEqual(PLAN_DE_EJEMPLO);
  });
});
