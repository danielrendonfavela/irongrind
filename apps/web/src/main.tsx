import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { mantenerAlDia } from './infrastructure/dispositivo/actualizacion';
import { crearAlarma } from './infrastructure/dispositivo/alarma';
import { pantalla } from './infrastructure/dispositivo/pantalla';
import { portapapeles } from './infrastructure/dispositivo/portapapeles';
import { preferencias } from './infrastructure/dispositivo/preferencias';
import { evitarZoom } from './infrastructure/dispositivo/sinZoom';
import { App, type Servicios } from './presentation/App';
import './presentation/styles/tokens.css';
import './presentation/styles/base.css';

type Datos = Pick<
  Servicios,
  'autenticacion' | 'repositorioDe' | 'crossfitDe' | 'marcasDe' | 'conexionAsistente'
>;

async function datos(): Promise<Datos> {
  if (import.meta.env.DEV && import.meta.env.MODE === 'demo') {
    const demo = await import('./infrastructure/demo/adaptadores');
    const repositorio = demo.crearRepositorioDemo();
    const { crearCrossfitDemo } = await import('./infrastructure/demo/crossfit');
    const crossfit = crearCrossfitDemo();
    const { crearMarcasDemo } = await import('./infrastructure/demo/marcas');
    const marcas = crearMarcasDemo();
    return {
      autenticacion: demo.autenticacionDemo,
      repositorioDe: () => repositorio,
      crossfitDe: () => crossfit,
      marcasDe: () => marcas,
      conexionAsistente: demo.conexionDemo,
    };
  }
  const [
    { iniciarFirebase },
    { crearAutenticacion },
    { crearSesionRepository },
    { crearCrossfitRepository },
    { crearMarcaRepository },
    { crearConexionAsistente },
  ] = await Promise.all([
    import('./infrastructure/firebase/app'),
    import('./infrastructure/firebase/autenticacion'),
    import('./infrastructure/firebase/sesionRepository'),
    import('./infrastructure/firebase/crossfitRepository'),
    import('./infrastructure/firebase/marcaRepository'),
    import('./infrastructure/firebase/conexionAsistente'),
  ]);
  const { auth, db } = iniciarFirebase(import.meta.env);
  return {
    autenticacion: crearAutenticacion(auth),
    repositorioDe: (usuarioId) => crearSesionRepository(db, usuarioId),
    crossfitDe: (usuarioId) => crearCrossfitRepository(db, usuarioId),
    marcasDe: (usuarioId) => crearMarcaRepository(db, usuarioId),
    conexionAsistente: crearConexionAsistente(auth),
  };
}

/** WorkOS envía a /conectar?external_auth_id=… para que el usuario autorice. */
function solicitudDeAcceso({ pathname, search }: Location): string | null {
  return pathname === '/conectar' ? new URLSearchParams(search).get('external_auth_id') : null;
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
    solicitudDeAcceso: solicitudDeAcceso(window.location),
  };
  createRoot(root).render(
    <StrictMode>
      <App servicios={servicios} />
    </StrictMode>,
  );
}

mantenerAlDia();
evitarZoom();
void arrancar();
