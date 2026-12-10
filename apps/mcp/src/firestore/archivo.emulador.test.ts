import { crearRegistro } from '@irongrind/core';
import { crossfitDePrueba, planDePrueba } from '@irongrind/core/pruebas';
import { deleteApp, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { afterAll, describe, expect, it } from 'vitest';
import { crearArchivo, crearArchivoCrossfit } from './archivo';

// `emulators:exec` define FIRESTORE_EMULATOR_HOST, así que nunca toca un proyecto real.
const app = initializeApp({ projectId: 'demo-irongrind' }, 'archivo');
const db = getFirestore(app);
afterAll(() => deleteApp(app));

describe('archivo de sesiones en Firestore', () => {
  it('crea, respalda, borra y restaura una sesión', async () => {
    const archivo = crearArchivo(db, `usuario-${String(Date.now())}`);
    const plan = planDePrueba();
    const id = await archivo.crear({ plan, registro: crearRegistro(plan) });
    const sesion = await archivo.obtener(id);
    expect(sesion?.plan).toEqual(plan);

    if (!sesion) return;
    await archivo.respaldar(sesion, 'antes de borrar');
    await archivo.borrar(id);
    expect(await archivo.listar()).toEqual([]);

    const [respaldo] = await archivo.respaldos();
    expect(respaldo).toMatchObject({ motivo: 'antes de borrar', sesion });
    if (respaldo) await archivo.escribir(respaldo.sesion);
    expect(await archivo.listar()).toEqual([sesion]);
  });

  it('guarda el CrossFit aparte del gym', async () => {
    const usuario = `usuario-crossfit-${String(Date.now())}`;
    const crossfit = crearArchivoCrossfit(db, usuario);
    const { id: _id, ...nueva } = crossfitDePrueba('sin-guardar');
    const id = await crossfit.crear(nueva);
    const sesion = await crossfit.obtener(id);
    expect(sesion).toEqual({ id, ...nueva });

    if (!sesion) return;
    await crossfit.respaldar(sesion, 'antes de borrar');
    await crossfit.borrar(id);
    expect(await crossfit.respaldos()).toMatchObject([{ motivo: 'antes de borrar', sesion }]);
    const gym = crearArchivo(db, usuario);
    expect(await gym.listar()).toEqual([]);
    expect(await gym.respaldos()).toEqual([]);
  });
});
