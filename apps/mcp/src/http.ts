import type { ArchivoCrossfit, ArchivoMarcas, ArchivoSesiones } from '@irongrind/core';
import { createMcpHandler } from '@modelcontextprotocol/server';
import { z } from 'zod';
import { completarAcceso, type DependenciasAcceso } from './acceso/completar';
import type { VerificarToken } from './acceso/token';
import { crearServidor } from './servidor';

export interface Dependencias extends DependenciasAcceso {
  emisor: string;
  recurso: string;
  verificarToken: VerificarToken;
  archivoDe: (uid: string) => ArchivoSesiones;
  crossfitDe: (uid: string) => ArchivoCrossfit;
  marcasDe: (uid: string) => ArchivoMarcas;
  leerGrafica: () => string;
}

const METADATOS = '/.well-known/oauth-protected-resource';

const json = (estado: number, cuerpo: unknown, cabeceras: Record<string, string> = {}) =>
  new Response(JSON.stringify(cuerpo), {
    status: estado,
    headers: { 'content-type': 'application/json', ...cabeceras },
  });

/** 401 con la pista que el cliente MCP usa para descubrir dónde autorizarse. */
function sinAutorizacion(recurso: string): Response {
  const metadatos = new URL(`${METADATOS}/mcp`, recurso).href;
  const pista = `Bearer error="invalid_token", resource_metadata="${metadatos}"`;
  return json(401, { error: 'invalid_token' }, { 'www-authenticate': pista });
}

async function atenderMcp(peticion: Request, deps: Dependencias): Promise<Response> {
  const token = /^Bearer (.+)$/i.exec(peticion.headers.get('authorization') ?? '')?.[1];
  const uid = token ? await deps.verificarToken(token) : null;
  if (!uid) return sinAutorizacion(deps.recurso);
  // El token puede seguir vigente después de quitar a alguien de la lista.
  if (!(await deps.permitido(uid))) {
    deps.avisar(`Cuenta fuera de la lista de permitidos: ${uid}`);
    return json(403, { error: 'Esta cuenta no tiene acceso.' });
  }
  const archivos = {
    sesiones: deps.archivoDe(uid),
    crossfit: deps.crossfitDe(uid),
    marcas: deps.marcasDe(uid),
  };
  return createMcpHandler(() => crearServidor(archivos, deps.leerGrafica)).fetch(peticion);
}

const peticionDeAcceso = z.object({
  idToken: z.string().min(1),
  externalAuthId: z.string().min(1),
});

async function atenderAcceso(peticion: Request, deps: Dependencias): Promise<Response> {
  const datos = peticionDeAcceso.safeParse(await peticion.json().catch(() => null));
  if (!datos.success) return json(400, { error: 'Petición incompleta.' });
  const { estado, cuerpo } = await completarAcceso(datos.data, deps);
  return json(estado, cuerpo);
}

export function crearManejador(deps: Dependencias): (peticion: Request) => Promise<Response> {
  return async (peticion) => {
    const { pathname } = new URL(peticion.url);
    if (pathname === METADATOS || pathname === `${METADATOS}/mcp`) {
      return json(200, {
        resource: deps.recurso,
        authorization_servers: [deps.emisor],
        bearer_methods_supported: ['header'],
      });
    }
    if (pathname === '/mcp') return atenderMcp(peticion, deps);
    if (pathname === '/oauth/completar' && peticion.method === 'POST') {
      return atenderAcceso(peticion, deps);
    }
    return json(404, { error: 'No encontrado' });
  };
}
