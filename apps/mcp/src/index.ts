import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { defineSecret, defineString } from 'firebase-functions/params';
import { onRequest } from 'firebase-functions/v2/https';
import { createRemoteJWKSet } from 'jose';
import { crearVerificador } from './acceso/token';
import { crearArchivo } from './firestore/archivo';
import { crearManejador } from './http';
import { aPeticionWeb, responder } from './nube';

const claveWorkos = defineSecret('WORKOS_API_KEY');
const dominioAuthkit = defineString('AUTHKIT_DOMAIN');
const urlRecurso = defineString('MCP_RECURSO');

initializeApp();

function crear() {
  const db = getFirestore();
  const emisor = dominioAuthkit.value();
  const recurso = urlRecurso.value();
  const claves = createRemoteJWKSet(new URL('/oauth2/jwks', emisor));
  return crearManejador({
    emisor,
    recurso,
    verificarToken: crearVerificador({ emisor, recurso, claves }),
    verificarFirebase: async (idToken) => {
      // `true` rechaza también sesiones revocadas y cuentas deshabilitadas.
      const token = await getAuth().verifyIdToken(idToken, true);
      const { uid, email, email_verified: verificado } = token;
      return email && verificado ? { uid, correo: email } : null;
    },
    permitido: async (uid) => (await db.collection('permitidos').doc(uid).get()).exists,
    archivoDe: (uid) => crearArchivo(db, uid),
    claveWorkos: () => claveWorkos.value(),
    pedir: fetch,
  });
}

let manejador: ReturnType<typeof crearManejador> | undefined;

export const mcp = onRequest(
  // `maxInstances` pone un tope al gasto si alguien abusa de la URL.
  { region: 'us-central1', secrets: [claveWorkos], maxInstances: 3, invoker: 'public' },
  async (req, res) => {
    manejador ??= crear();
    await responder(res, await manejador(aPeticionWeb(req)));
  },
);
