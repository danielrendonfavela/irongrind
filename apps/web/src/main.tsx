import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { iniciarFirebase } from './infrastructure/firebase/app';
import { crearAutenticacion } from './infrastructure/firebase/autenticacion';
import { crearSesionRepository } from './infrastructure/firebase/sesionRepository';
import { App } from './presentation/App';
import './presentation/styles/tokens.css';
import './presentation/styles/base.css';

const root = document.getElementById('root');
if (!root) throw new Error('Falta el elemento #root en index.html');

const { auth, db } = iniciarFirebase(import.meta.env);
const autenticacion = crearAutenticacion(auth);
const repositorioDe = (usuarioId: string) => crearSesionRepository(db, usuarioId);

createRoot(root).render(
  <StrictMode>
    <App autenticacion={autenticacion} repositorioDe={repositorioDe} />
  </StrictMode>,
);
