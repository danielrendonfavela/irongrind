import { instruccionesParaIA, type ArchivoCrossfit, type ArchivoSesiones } from '@irongrind/core';
import { McpServer } from '@modelcontextprotocol/server';
import { INSTRUCCIONES_CROSSFIT, registrarCrossfit } from './crossfit';
import { registrarAjuste, registrarCambiosConPermiso, registrarRutinas } from './escritura';
import { registrarLectura } from './lectura';

const INSTRUCCIONES = `IronGrind guarda las rutinas de gym del usuario y lo que registra al hacerlas.
Antes de armar una rutina, revisa sus sesiones recientes, sus workouts de CrossFit y el historial
de los ejercicios.
Antes de ajustar una sesión con anotaciones, corregir lo registrado, borrar o restaurar, di qué vas
a cambiar y pide permiso.

${INSTRUCCIONES_CROSSFIT}

${instruccionesParaIA()}`;

/** El servidor de un usuario: solo ve los archivos que se le entregan. */
export function crearServidor(archivo: ArchivoSesiones, crossfit: ArchivoCrossfit): McpServer {
  const servidor = new McpServer(
    { name: 'irongrind', version: '1.0.0' },
    { instructions: INSTRUCCIONES },
  );
  registrarLectura(servidor, archivo, crossfit);
  registrarRutinas(servidor, archivo);
  registrarAjuste(servidor, archivo);
  registrarCambiosConPermiso(servidor, archivo, crossfit);
  registrarCrossfit(servidor, crossfit);
  return servidor;
}
