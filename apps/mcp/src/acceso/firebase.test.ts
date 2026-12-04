import type { DecodedIdToken } from 'firebase-admin/auth';
import { describe, expect, it } from 'vitest';
import { crearVerificadorFirebase } from './firebase';

const conToken = (datos: Partial<DecodedIdToken>) =>
  crearVerificadorFirebase({
    verifyIdToken: () => Promise.resolve(datos as DecodedIdToken),
  });

describe('verificación del token de Firebase', () => {
  it('entrega la identidad con el correo verificado', async () => {
    const verificar = conToken({ uid: 'ana', email: 'ana@example.com', email_verified: true });
    expect(await verificar('t')).toEqual({ uid: 'ana', correo: 'ana@example.com' });
  });

  it('rechaza un correo sin verificar', async () => {
    const verificar = conToken({ uid: 'ana', email: 'ana@example.com', email_verified: false });
    expect(await verificar('t')).toBeNull();
  });

  it('un token que Firebase rechaza no lanza: no hay identidad', async () => {
    const verificar = crearVerificadorFirebase({
      verifyIdToken: () => Promise.reject(new Error('caducado')),
    });
    expect(await verificar('t')).toBeNull();
  });
});
