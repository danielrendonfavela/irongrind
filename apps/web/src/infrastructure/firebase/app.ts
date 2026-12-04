import { initializeApp, type FirebaseOptions } from 'firebase/app';
import { connectAuthEmulator, getAuth } from 'firebase/auth';
import {
  connectFirestoreEmulator,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from 'firebase/firestore';

/** Proyecto ficticio: los emuladores aceptan cualquier id que empiece con "demo-". */
const CONFIG_EMULADOR: FirebaseOptions = {
  apiKey: 'demo',
  authDomain: 'demo-irongrind.firebaseapp.com',
  projectId: 'demo-irongrind',
};

function leerConfig(env: ImportMetaEnv): { opciones: FirebaseOptions; emulador: boolean } {
  const { VITE_FIREBASE_API_KEY: apiKey, VITE_FIREBASE_PROJECT_ID: projectId } = env;
  if (apiKey && projectId) {
    const opciones = {
      apiKey,
      projectId,
      authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
      appId: env.VITE_FIREBASE_APP_ID,
    };
    return { opciones: opciones as FirebaseOptions, emulador: false };
  }
  // Sin configuración solo se permite el desarrollo local, nunca una versión publicada.
  if (!env.DEV) throw new Error('Falta la configuración de Firebase (variables VITE_FIREBASE_*)');
  return { opciones: CONFIG_EMULADOR, emulador: true };
}

export function iniciarFirebase(env: ImportMetaEnv) {
  const { opciones, emulador } = leerConfig(env);
  const app = initializeApp(opciones);
  const auth = getAuth(app);
  // La caché en el dispositivo permite seguir registrando series sin señal en el gym.
  const db = initializeFirestore(app, {
    localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
  });
  if (emulador) {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099');
    connectFirestoreEmulator(db, '127.0.0.1', 8080);
  }
  return { auth, db };
}
