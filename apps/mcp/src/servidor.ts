import { instruccionesParaIA, type ArchivosDeUsuario } from '@irongrind/core';
import { McpServer } from '@modelcontextprotocol/server';
import { INSTRUCCIONES_CROSSFIT, registrarCrossfit } from './crossfit';
import { registrarAjuste, registrarCambiosConPermiso, registrarRutinas } from './escritura';
import { registrarGrafica } from './grafica';
import { registrarLectura } from './lectura';
import { INSTRUCCIONES_PRS, registrarPrs } from './prs';

const INSTRUCCIONES = `IronGrind guarda las rutinas de gym del usuario y lo que registra al hacerlas.
Antes de armar una rutina, revisa sus sesiones recientes, sus workouts de CrossFit y el historial
de los ejercicios.
Antes de ajustar una sesión con anotaciones, corregir lo registrado, borrar o restaurar, di qué vas
a cambiar y pide permiso.

${INSTRUCCIONES_CROSSFIT}

${INSTRUCCIONES_PRS}

${instruccionesParaIA()}`;

/** El servidor de un usuario: solo ve los archivos que se le entregan. */
export function crearServidor(archivos: ArchivosDeUsuario, leerGrafica: () => string): McpServer {
  const { sesiones: archivo, crossfit } = archivos;
  const servidor = new McpServer(
    { name: 'irongrind', version: '1.0.0' },
    { instructions: INSTRUCCIONES },
  );
  registrarLectura(servidor, archivos);
  registrarRutinas(servidor, archivo);
  registrarAjuste(servidor, archivo);
  registrarCambiosConPermiso(servidor, archivos);
  registrarCrossfit(servidor, crossfit);
  registrarPrs(servidor, archivos);
  registrarGrafica(servidor, archivos, leerGrafica);
  return servidor;
}
