import type { ResultadoValidacion } from '@irongrind/core';
import type { CallToolResult } from '@modelcontextprotocol/server';

export function comoTexto(datos: unknown): CallToolResult {
  return { content: [{ type: 'text', text: JSON.stringify(datos) }] };
}

export function fallo(errores: string[]): CallToolResult {
  return { content: [{ type: 'text', text: errores.join('\n') }], isError: true };
}

export function comoResultado(resultado: ResultadoValidacion<unknown>): CallToolResult {
  return resultado.ok ? comoTexto(resultado.valor) : fallo(resultado.errores);
}
