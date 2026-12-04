import { archivoEnMemoria, planDePrueba } from '@irongrind/core/pruebas';
import { Client } from '@modelcontextprotocol/client';
import { InMemoryTransport } from '@modelcontextprotocol/server';
import { beforeEach, describe, expect, it } from 'vitest';
import { crearServidor } from './servidor';

let cliente: Client;
let datos: ReturnType<typeof archivoEnMemoria>;

beforeEach(async () => {
  datos = archivoEnMemoria();
  const [ladoCliente, ladoServidor] = InMemoryTransport.createLinkedPair();
  await crearServidor(datos.archivo).connect(ladoServidor);
  cliente = new Client({ name: 'prueba', version: '1.0.0' });
  await cliente.connect(ladoCliente);
});

async function llamar(name: string, args: Record<string, unknown> = {}) {
  const resultado = await cliente.callTool({ name, arguments: args });
  const [primero] = resultado.content;
  const texto = primero?.type === 'text' ? primero.text : '';
  return { error: resultado.isError === true, texto };
}

describe('servidor MCP', () => {
  it('marca como destructivas solo las herramientas que piden permiso', async () => {
    const { tools } = await cliente.listTools();
    const destructivas = tools.filter((t) => t.annotations?.destructiveHint).map((t) => t.name);
    expect(destructivas.sort()).toEqual([
      'ajustar_sesion_anotada',
      'borrar_sesion',
      'corregir_registro',
      'restaurar_respaldo',
    ]);
    expect(tools).toHaveLength(10);
  });

  it('describe a la IA la forma del plan', async () => {
    const { tools } = await cliente.listTools();
    const esquema = JSON.stringify(tools.find((t) => t.name === 'crear_rutina')?.inputSchema);
    for (const campo of ['ejercicios', 'descansoSeg', 'aproximacion', 'medida']) {
      expect(esquema).toContain(campo);
    }
  });

  it('crea una rutina que luego se puede listar y ver', async () => {
    const creada = await llamar('crear_rutina', { plan: planDePrueba() });
    expect(creada.error).toBe(false);
    expect((await llamar('listar_sesiones')).texto).toContain('planeada');
    expect((await llamar('ver_sesion', { id: 'nueva-1' })).texto).toContain('Farmer carry');
  });

  it('explica en español por qué rechaza un plan', async () => {
    const r = await llamar('crear_rutina', { plan: { ...planDePrueba(), fecha: 'mañana' } });
    expect(r.error).toBe(true);
    expect(r.texto).toContain('AAAA-MM-DD');
    expect(datos.sesiones.size).toBe(0);
  });

  it('borrar deja un respaldo que se puede restaurar', async () => {
    await llamar('crear_rutina', { plan: planDePrueba() });
    await llamar('borrar_sesion', { id: 'nueva-1' });
    expect(datos.sesiones.size).toBe(0);
    const respaldos = (await llamar('listar_respaldos')).texto;
    expect(respaldos).toContain('antes de borrar');
    await llamar('restaurar_respaldo', { respaldoId: 'respaldo-1' });
    expect(datos.sesiones.has('nueva-1')).toBe(true);
  });
});
