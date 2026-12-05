import { once } from 'node:events';
import type { Request as PeticionNode, Response as RespuestaNode } from 'express';

/** Traduce entre el servidor de Cloud Functions (Express) y las peticiones web estándar. */
export function aPeticionWeb(req: PeticionNode & { rawBody?: Buffer }): Request {
  const cabeceras = new Headers();
  for (const [nombre, valor] of Object.entries(req.headers)) {
    if (valor !== undefined) cabeceras.set(nombre, Array.isArray(valor) ? valor.join(', ') : valor);
  }
  const conCuerpo = req.method !== 'GET' && req.method !== 'HEAD' && req.rawBody;
  return new Request(new URL(req.originalUrl, `https://${req.hostname}`), {
    method: req.method,
    headers: cabeceras,
    ...(conCuerpo ? { body: new Uint8Array(conCuerpo) } : {}),
  });
}

export async function responder(res: RespuestaNode, respuesta: Response): Promise<void> {
  res.status(respuesta.status);
  respuesta.headers.forEach((valor, nombre) => res.setHeader(nombre, valor));
  // Las respuestas de MCP pueden ser un flujo: se envía conforme llega.
  for await (const trozo of respuesta.body ?? []) {
    if (!res.write(trozo)) await once(res, 'drain');
  }
  res.end();
}
