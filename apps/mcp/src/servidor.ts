import { instruccionesParaIA, type ArchivoSesiones } from '@irongrind/core';
import { McpServer } from '@modelcontextprotocol/server';
import { registrarAjuste, registrarCambiosConPermiso, registrarRutinas } from './escritura';
import { registrarLectura } from './lectura';

const INSTRUCCIONES = `IronGrind guarda las rutinas de gym del usuario y lo que registra al hacerlas.
Antes de armar una rutina, revisa sus sesiones recientes y el historial de los ejercicios.
Antes de ajustar una sesión con anotaciones, corregir lo registrado, borrar o restaurar, di qué vas
a cambiar y pide permiso.

${instruccionesParaIA()}`;

/** El servidor de un usuario: solo ve el archivo que se le entrega. */
export function crearServidor(archivo: ArchivoSesiones): McpServer {
  const servidor = new McpServer(
    { name: 'irongrind', version: '1.0.0' },
    { instructions: INSTRUCCIONES },
  );
  registrarLectura(servidor, archivo);
  registrarRutinas(servidor, archivo);
  registrarAjuste(servidor, archivo);
  registrarCambiosConPermiso(servidor, archivo);
  return servidor;
}
