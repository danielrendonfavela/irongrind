import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  alternarSerieHecha,
  crearRegistro,
  documentoDeCrossfit,
  documentoDeMarca,
  documentoDeSesion,
  type PlanSesion,
  type SesionesGuardadas,
  type SesionRepository,
} from '@irongrind/core';
import { deleteDoc, doc, getDoc, setDoc, type Firestore } from 'firebase/firestore';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import reglas from '../../../../../firestore.rules?raw';
import { crearSesionRepository } from './sesionRepository';

const plan: PlanSesion = {
  fecha: '2026-12-04',
  titulo: 'Pierna',
  calentamiento: [],
  ejercicios: [
    {
      id: 'a',
      bloque: 'A',
      nombre: 'Prensa',
      medida: 'reps',
      unidad: 'lb',
      porMano: false,
      porLado: false,
      descansoSeg: 90,
      series: [{ aproximacion: false, peso: 180, cantidad: 10 }],
    },
  ],
  cierre: [],
};
const nueva = { plan, registro: crearRegistro(plan) };
const documento = documentoDeSesion(nueva);

let entorno: RulesTestEnvironment;

beforeAll(async () => {
  entorno = await initializeTestEnvironment({
    projectId: 'demo-irongrind',
    firestore: { rules: reglas },
  });
});
beforeEach(async () => {
  await entorno.clearFirestore();
  await entorno.withSecurityRulesDisabled(async (contexto) => {
    await setDoc(doc(contexto.firestore() as unknown as Firestore, 'permitidos', 'ana'), {});
  });
});
afterAll(() => entorno.cleanup());

// El contexto de pruebas entrega una instancia compat, que la API modular acepta.
const como = (uid: string) => entorno.authenticatedContext(uid).firestore() as unknown as Firestore;
const anonimo = () => entorno.unauthenticatedContext().firestore() as unknown as Firestore;
const ruta = (db: Firestore) => doc(db, 'users', 'ana', 'sesiones', 's1');

describe('reglas de seguridad', () => {
  it('el dueño puede crear y leer su sesión', async () => {
    await assertSucceeds(setDoc(ruta(como('ana')), documento));
    await assertSucceeds(getDoc(ruta(como('ana'))));
  });

  it('una app sin actualizar todavía puede guardar con la versión anterior', async () => {
    await assertSucceeds(setDoc(ruta(como('ana')), { ...documento, schemaVersion: 1 }));
  });

  it('otro usuario no puede leer ni escribir', async () => {
    await assertSucceeds(setDoc(ruta(como('ana')), documento));
    await assertFails(getDoc(ruta(como('beto'))));
    await assertFails(setDoc(ruta(como('beto')), documento));
  });

  it('una cuenta que no está en la lista no puede ni con sus propias sesiones', async () => {
    const propia = doc(como('caro'), 'users', 'caro', 'sesiones', 's1');
    await assertFails(setDoc(propia, documento));
    await assertFails(getDoc(propia));
  });

  it('nadie puede agregarse a la lista ni leerla', async () => {
    await assertFails(setDoc(doc(como('caro'), 'permitidos', 'caro'), {}));
    await assertFails(getDoc(doc(como('ana'), 'permitidos', 'ana')));
  });

  it('sin iniciar sesión no se puede nada', async () => {
    await assertFails(getDoc(ruta(anonimo())));
    await assertFails(setDoc(ruta(anonimo()), documento));
  });

  it('rechaza documentos con otra forma', async () => {
    const db = como('ana');
    await assertFails(setDoc(ruta(db), { ...documento, extra: true }));
    await assertFails(setDoc(ruta(db), { ...documento, schemaVersion: 3 }));
    await assertFails(setDoc(ruta(db), { ...documento, plan: { ...plan, fecha: 'hoy' } }));
    await assertFails(setDoc(ruta(db), { schemaVersion: 1, plan }));
  });

  it('nadie puede borrar sesiones', async () => {
    await assertSucceeds(setDoc(ruta(como('ana')), documento));
    await assertFails(deleteDoc(ruta(como('ana'))));
  });

  it('fuera de las sesiones todo está negado', async () => {
    await assertFails(setDoc(doc(como('ana'), 'users', 'ana'), { nombre: 'Ana' }));
  });
});

describe('reglas de CrossFit', () => {
  const workout = documentoDeCrossfit({
    fecha: '2026-12-09',
    personas: 1,
    bloques: [
      {
        formato: 'for_time',
        buyIn: [],
        ejercicios: [{ nombre: 'Burpee', cantidad: [50], medida: 'reps', unidadPeso: 'lb' }],
        buyOut: [],
      },
    ],
  });
  const rutaCrossfit = (db: Firestore) => doc(db, 'users', 'ana', 'crossfit', 'c1');

  it('solo el dueño puede crear y leer sus workouts', async () => {
    await assertSucceeds(setDoc(rutaCrossfit(como('ana')), workout));
    await assertSucceeds(getDoc(rutaCrossfit(como('ana'))));
    await assertFails(getDoc(rutaCrossfit(como('beto'))));
    await assertFails(setDoc(rutaCrossfit(anonimo()), workout));
  });

  it('solo el dueño puede borrar un workout', async () => {
    await assertSucceeds(setDoc(rutaCrossfit(como('ana')), workout));
    await assertFails(deleteDoc(rutaCrossfit(como('beto'))));
    await assertFails(deleteDoc(rutaCrossfit(anonimo())));
    await assertSucceeds(deleteDoc(rutaCrossfit(como('ana'))));
  });

  it('acepta los guardados con la versión anterior', async () => {
    await assertSucceeds(setDoc(rutaCrossfit(como('ana')), { ...workout, schemaVersion: 1 }));
  });

  it('rechaza documentos con otra forma', async () => {
    const db = como('ana');
    await assertFails(setDoc(rutaCrossfit(db), { ...workout, extra: true }));
    await assertFails(setDoc(rutaCrossfit(db), { ...workout, fecha: 'ayer' }));
    await assertFails(setDoc(rutaCrossfit(db), documento));
  });
});

describe('reglas de marcas a mano', () => {
  const marca = documentoDeMarca({
    nombre: 'Deadlift',
    fecha: '2026-12-10',
    peso: 315,
    unidad: 'lb',
    reps: 3,
  });
  const rutaMarca = (db: Firestore) => doc(db, 'users', 'ana', 'marcas', 'm1');

  it('solo el dueño puede crear, leer y borrar', async () => {
    await assertSucceeds(setDoc(rutaMarca(como('ana')), marca));
    await assertSucceeds(getDoc(rutaMarca(como('ana'))));
    await assertFails(getDoc(rutaMarca(como('beto'))));
    await assertFails(deleteDoc(rutaMarca(como('beto'))));
    await assertFails(setDoc(rutaMarca(anonimo()), marca));
    await assertSucceeds(deleteDoc(rutaMarca(como('ana'))));
  });

  it('rechaza documentos con otra forma', async () => {
    const db = como('ana');
    await assertFails(setDoc(rutaMarca(db), { ...marca, extra: true }));
    await assertFails(setDoc(rutaMarca(db), { ...marca, peso: 'mucho' }));
    await assertFails(setDoc(rutaMarca(db), { ...marca, fecha: 'ayer' }));
  });
});

/** La primera lista que entrega el repositorio; luego deja de observar. */
function primeraEntrega(repositorio: SesionRepository): Promise<SesionesGuardadas> {
  return new Promise((resolve, reject) => {
    const dejar = repositorio.observar((guardadas) => {
      resolve(guardadas);
      queueMicrotask(() => {
        dejar();
      });
    }, reject);
  });
}

describe('repositorio de sesiones', () => {
  it('crea, guarda el registro y entrega lo guardado', async () => {
    const repositorio = crearSesionRepository(como('ana'), 'ana');
    const { id, confirmada } = repositorio.crear(nueva);
    await confirmada;
    const registro = alternarSerieHecha(nueva.registro, 'a', 0, new Date('2026-12-04T01:00:00Z'));
    await repositorio.guardarRegistro(id, registro);

    const guardadas = await primeraEntrega(repositorio);
    expect(guardadas).toEqual({ sesiones: [{ id, plan, registro }], ilegibles: [] });
  });

  it('informa los documentos ilegibles sin esconder los demás', async () => {
    await entorno.withSecurityRulesDisabled(async (contexto) => {
      const db = contexto.firestore() as unknown as Firestore;
      await setDoc(doc(db, 'users', 'ana', 'sesiones', 'rota'), { schemaVersion: 1 });
      await setDoc(ruta(db), documento);
    });
    const repositorio = crearSesionRepository(como('ana'), 'ana');
    const guardadas = await primeraEntrega(repositorio);
    expect(guardadas.ilegibles).toEqual(['rota']);
    expect(guardadas.sesiones.map((s) => s.id)).toEqual(['s1']);
  });
});
