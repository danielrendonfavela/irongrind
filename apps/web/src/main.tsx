import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { crearAlarma } from './infrastructure/dispositivo/alarma';
import { pantalla } from './infrastructure/dispositivo/pantalla';
import { portapapeles } from './infrastructure/dispositivo/portapapeles';
import { preferencias } from './infrastructure/dispositivo/preferencias';
import { App, type Servicios } from './presentation/App';
import './presentation/styles/tokens.css';
import './presentation/styles/base.css';

async function datos(): Promise<Pick<Servicios, 'autenticacion' | 'repositorioDe'>> {
  if (import.meta.env.DEV && import.meta.env.MODE === 'demo') {
    const demo = await import('./infrastructure/demo/adaptadores');
    const repositorio = demo.crearRepositorioDemo();
    return { autenticacion: demo.autenticacionDemo, repositorioDe: () => repositorio };
  }
  const [{ iniciarFirebase }, { crearAutenticacion }, { crearSesionRepository }] =
    await Promise.all([
      import('./infrastructure/firebase/app'),
      import('./infrastructure/firebase/autenticacion'),
      import('./infrastructure/firebase/sesionRepository'),
    ]);
  const { auth, db } = iniciarFirebase(import.meta.env);
  return {
    autenticacion: crearAutenticacion(auth),
    repositorioDe: (usuarioId) => crearSesionRepository(db, usuarioId),
  };
}

async function arrancar() {
  const root = document.getElementById('root');
  if (!root) throw new Error('Falta el elemento #root en index.html');
  const servicios = {
    ...(await datos()),
    alarma: crearAlarma(),
    pantalla,
    portapapeles,
    preferencias,
  };
  createRoot(root).render(
    <StrictMode>
      <App servicios={servicios} />
    </StrictMode>,
  );
}

void arrancar();
