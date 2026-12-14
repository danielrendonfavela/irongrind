import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { logger } from 'firebase-functions';
import { defineSecret, defineString } from 'firebase-functions/params';
import { onRequest } from 'firebase-functions/v2/https';
import { createRemoteJWKSet } from 'jose';
import { readFileSync } from 'node:fs';
import { crearVerificadorFirebase } from './acceso/firebase';
import { crearVerificador } from './acceso/token';
import { crearArchivo, crearArchivoCrossfit, crearArchivoMarcas } from './firestore/archivo';
import { crearManejador } from './http';
import { aPeticionWeb, responder } from './nube';

const claveWorkos = defineSecret('WORKOS_API_KEY');
const dominioAuthkit = defineString('AUTHKIT_DOMAIN');
const urlRecurso = defineString('MCP_RECURSO');

initializeApp();

function crear() {
  const db = getFirestore();
  // El emisor se compara tal cual con el token: una diagonal de más lo rechazaría todo.
  const emisor = dominioAuthkit.value().replace(/\/+$/, '');
  const recurso = urlRecurso.value();
  const claves = createRemoteJWKSet(new URL('/oauth2/jwks', emisor));
  return crearManejador({
    emisor,
    recurso,
    verificarToken: crearVerificador({
      emisor,
      recurso,
      claves,
      alRechazar: (rechazo) => {
        logger.warn('Token rechazado', { ...rechazo, esperado: recurso });
      },
    }),
    verificarFirebase: crearVerificadorFirebase(getAuth()),
    permitido: async (uid) => (await db.collection('permitidos').doc(uid).get()).exists,
    archivoDe: (uid) => crearArchivo(db, uid),
    crossfitDe: (uid) => crearArchivoCrossfit(db, uid),
    marcasDe: (uid) => crearArchivoMarcas(db, uid),
    // La escribe `scripts/empaquetar.mjs` junto a este archivo.
    leerGrafica: () => readFileSync(new URL('./grafica.html', import.meta.url), 'utf8'),
    avisar: (mensaje) => {
      logger.warn(mensaje);
    },
    claveWorkos: () => claveWorkos.value(),
    pedir: fetch,
  });
}

let manejador: ReturnType<typeof crearManejador> | undefined;

export const mcp = onRequest(
  // `maxInstances` pone un tope al gasto si alguien abusa de la URL.
  { region: 'us-central1', secrets: [claveWorkos], maxInstances: 3, invoker: 'public' },
  async (req, res) => {
    try {
      manejador ??= crear();
      await responder(res, await manejador(aPeticionWeb(req)));
    } catch (error) {
      logger.error('Fallo al atender la petición', error);
      if (res.headersSent) res.end();
      else res.status(500).json({ error: 'Error interno' });
    }
  },
);
