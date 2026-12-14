import { graficaDeEjercicio, type ArchivosDeUsuario } from '@irongrind/core';
import type { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';
import { comoTexto, fallo } from './respuesta';

const URI = 'ui://irongrind/grafica.html';
/** El tipo que la extensión MCP Apps exige para que el chat lo dibuje (ADR 0014). */
const TIPO = 'text/html;profile=mcp-app';

export function registrarGrafica(
  servidor: McpServer,
  archivos: ArchivosDeUsuario,
  leerVista: () => string,
): void {
  servidor.registerResource('grafica', URI, { mimeType: TIPO }, () => ({
    contents: [{ uri: URI, mimeType: TIPO, text: leerVista() }],
  }));

  servidor.registerTool(
    'grafica_ejercicio',
    {
      description:
        'Muestra al usuario la gráfica de un ejercicio con peso: la serie más pesada de cada día, ' +
        'en libras. Úsala cuando pregunte cómo va o cuánto ha subido. Para decidir cargas usa ' +
        'historial_ejercicio.',
      inputSchema: z.object({ nombre: z.string() }),
      annotations: { readOnlyHint: true },
      _meta: { ui: { resourceUri: URI } },
    },
    async ({ nombre }) => {
      const grafica = await graficaDeEjercicio(archivos, nombre);
      if (!grafica) return fallo([`No hay series con peso de "${nombre}".`]);
      return { ...comoTexto(grafica), structuredContent: { ...grafica } };
    },
  );
}
