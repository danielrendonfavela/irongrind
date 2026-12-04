import { defineConfig } from 'vitest/config';

/** Pruebas que necesitan el emulador de Firestore: `npm run test:emulador`. */
export default defineConfig({
  test: {
    include: ['apps/*/src/**/*.emulador.test.ts'],
    fileParallelism: false,
  },
});
