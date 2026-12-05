import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT, type CryptoKey } from 'jose';
import { beforeAll, describe, expect, it } from 'vitest';
import { crearVerificador, type VerificarToken } from './token';

const emisor = 'https://prueba.authkit.app';
const recurso = 'https://app.example/mcp';

let verificar: VerificarToken;
let propia: CryptoKey;
let ajena: CryptoKey;

beforeAll(async () => {
  const par = await generateKeyPair('RS256');
  propia = par.privateKey;
  ajena = (await generateKeyPair('RS256')).privateKey;
  const claves = createLocalJWKSet({ keys: [await exportJWK(par.publicKey)] });
  verificar = crearVerificador({ emisor, recurso, claves });
});

interface Cambios {
  iss?: string;
  aud?: string;
  exp?: string;
  extra?: Record<string, unknown>;
  clave?: CryptoKey;
}

function firmar({ iss = emisor, aud = recurso, exp = '5m', extra = {}, clave }: Cambios = {}) {
  return new SignJWT(extra)
    .setProtectedHeader({ alg: 'RS256' })
    .setSubject('uid-ana')
    .setIssuer(iss)
    .setAudience(aud)
    .setExpirationTime(exp)
    .sign(clave ?? propia);
}

describe('verificación del token', () => {
  it('un token válido entrega el usuario', async () => {
    expect(await verificar(await firmar())).toBe('uid-ana');
  });

  it.each([
    ['de otro emisor', { iss: 'https://otro.authkit.app' }],
    ['emitido para otro servidor', { aud: 'https://otro.example/mcp' }],
    ['caducado', { exp: '-1m' }],
    ['de un agente sin usuario', { extra: { sub_profile: 'ai_agent' } }],
  ])('rechaza uno %s', async (_caso, cambios) => {
    expect(await verificar(await firmar(cambios))).toBeNull();
  });

  it('al rechazar dice por qué, sin entregar el token', async () => {
    const motivos: unknown[] = [];
    const claves = createLocalJWKSet({ keys: [] });
    const conRegistro = crearVerificador({
      emisor,
      recurso,
      claves,
      alRechazar: (r) => {
        motivos.push(r);
      },
    });
    const token = await firmar({ aud: 'https://otro.example/mcp' });
    await conRegistro(token);
    expect(motivos).toMatchObject([{ emisor, destinatario: 'https://otro.example/mcp' }]);
    expect(JSON.stringify(motivos)).not.toContain(token);
  });

  it('rechaza una firma ajena y texto que no es un token', async () => {
    expect(await verificar(await firmar({ clave: ajena }))).toBeNull();
    expect(await verificar('no-es-un-token')).toBeNull();
  });
});
