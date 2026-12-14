import type { MarcaAMano, SesionCrossfit } from '@irongrind/core';
import { archivoEnMemoria, planDePrueba } from '@irongrind/core/pruebas';
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { describe, expect, it, vi } from 'vitest';
import { crearManejador, type Dependencias } from './http';

const recurso = 'https://app.example/mcp';

function preparar(cambios: Partial<Dependencias> = {}) {
  const datos = archivoEnMemoria();
  const pedir = vi.fn<typeof fetch>(() =>
    Promise.resolve(Response.json({ redirect_uri: 'https://authkit.example/seguir' })),
  );
  const deps: Dependencias = {
    emisor: 'https://prueba.authkit.app',
    recurso,
    verificarToken: (t) => Promise.resolve(t === 'token-de-ana' ? 'ana' : null),
    permitido: (uid) => Promise.resolve(uid === 'ana'),
    archivoDe: () => datos.archivo,
    crossfitDe: () => archivoEnMemoria<SesionCrossfit>().archivo,
    marcasDe: () => archivoEnMemoria<MarcaAMano>().archivo,
    leerGrafica: () => '',
    avisar: () => undefined,
    verificarFirebase: (t) =>
      Promise.resolve(t === 'firebase-de-ana' ? { uid: 'ana', correo: 'ana@example.com' } : null),
    claveWorkos: () => 'clave-de-prueba',
    pedir,
    ...cambios,
  };
  return { manejador: crearManejador(deps), datos, pedir };
}

const mcp = (token?: string) =>
  new Request(recurso, {
    method: 'POST',
    headers: token ? { authorization: `Bearer ${token}` } : {},
    body: '{}',
  });

const completar = (cuerpo: unknown) =>
  new Request('https://app.example/oauth/completar', {
    method: 'POST',
    body: JSON.stringify(cuerpo),
  });

describe('acceso al servidor MCP', () => {
  it('sin token responde 401 e indica dónde autorizarse', async () => {
    const respuesta = await preparar().manejador(mcp());
    expect(respuesta.status).toBe(401);
    expect(respuesta.headers.get('www-authenticate')).toContain(
      'resource_metadata="https://app.example/.well-known/oauth-protected-resource/mcp"',
    );
  });

  it('publica qué servidor de autorización usar', async () => {
    const respuesta = await preparar().manejador(
      new Request('https://app.example/.well-known/oauth-protected-resource/mcp'),
    );
    expect(await respuesta.json()).toMatchObject({
      resource: recurso,
      authorization_servers: ['https://prueba.authkit.app'],
    });
  });

  it('un token válido de una cuenta fuera de la lista no entra', async () => {
    const { manejador } = preparar({ permitido: () => Promise.resolve(false) });
    expect((await manejador(mcp('token-de-ana'))).status).toBe(403);
  });

  it('con token válido un cliente MCP crea una rutina por HTTP', async () => {
    const { manejador, datos } = preparar();
    const cliente = new Client({ name: 'prueba', version: '1.0.0' });
    await cliente.connect(
      new StreamableHTTPClientTransport(new URL(recurso), {
        fetch: (url, opciones) => manejador(new Request(url, opciones)),
        requestInit: { headers: { authorization: 'Bearer token-de-ana' } },
      }),
    );
    expect((await cliente.listTools()).tools).toHaveLength(22);
    await cliente.callTool({ name: 'crear_rutina', arguments: { plan: planDePrueba() } });
    expect(datos.sesiones.size).toBe(1);
    await cliente.close();
  });
});

describe('completar el acceso (Standalone Connect)', () => {
  const peticion = { idToken: 'firebase-de-ana', externalAuthId: 'abc' };

  it('manda a WorkOS la identidad del token verificado', async () => {
    const { manejador, pedir } = preparar();
    const respuesta = await manejador(completar({ ...peticion, uid: 'impostor' }));
    expect(await respuesta.json()).toEqual({ redirectUri: 'https://authkit.example/seguir' });
    const cuerpo = pedir.mock.calls[0]?.[1]?.body;
    expect(JSON.parse(typeof cuerpo === 'string' ? cuerpo : '')).toEqual({
      external_auth_id: 'abc',
      user: { id: 'ana', email: 'ana@example.com' },
    });
  });

  it('no avisa a WorkOS si la sesión no es válida o la cuenta no está permitida', async () => {
    const invalida = preparar();
    expect((await invalida.manejador(completar({ ...peticion, idToken: 'x' }))).status).toBe(401);
    const ajena = preparar({ permitido: () => Promise.resolve(false) });
    expect((await ajena.manejador(completar(peticion))).status).toBe(403);
    expect(invalida.pedir).not.toHaveBeenCalled();
    expect(ajena.pedir).not.toHaveBeenCalled();
  });

  async function registroDe(respuesta: Response) {
    const avisar = vi.fn<(mensaje: string) => void>();
    const { manejador } = preparar({ avisar, pedir: () => Promise.resolve(respuesta) });
    expect((await manejador(completar(peticion))).status).toBe(502);
    return avisar.mock.calls.join();
  }

  it('registra por qué WorkOS la rechazó, sin datos privados', async () => {
    const mensaje = 'abc no vale para ana@example.com con clave-de-prueba y firebase-de-ana';
    const registro = await registroDe(
      Response.json({ code: 'external_id_taken', message: mensaje }, { status: 422 }),
    );
    expect(registro).toContain('HTTP 422 external_id_taken');
    expect(registro).not.toMatch(/abc|ana@example\.com|clave-de-prueba|firebase-de-ana/);
  });

  it('registra si WorkOS responde bien pero sin a dónde seguir', async () => {
    expect(await registroDe(Response.json({}))).toContain('HTTP 200 sin redirect_uri');
  });

  it('informa si WorkOS rechaza la petición o llega incompleta', async () => {
    const { manejador } = preparar({
      pedir: () => Promise.resolve(Response.json({}, { status: 400 })),
    });
    expect((await manejador(completar(peticion))).status).toBe(502);
    expect((await manejador(completar({ idToken: 'x' }))).status).toBe(400);
  });
});
