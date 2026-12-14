import type { MarcaAMano, Sesion, SesionCrossfit } from '@irongrind/core';
import { archivoEnMemoria, planDePrueba } from '@irongrind/core/pruebas';
import { Client } from '@modelcontextprotocol/client';
import { InMemoryTransport } from '@modelcontextprotocol/server';
import { beforeEach, describe, expect, it } from 'vitest';
import { crearServidor } from './servidor';

let cliente: Client;
let datos: ReturnType<typeof archivoEnMemoria<Sesion>>;
let crossfit: ReturnType<typeof archivoEnMemoria<SesionCrossfit>>;
let marcas: ReturnType<typeof archivoEnMemoria<MarcaAMano>>;

beforeEach(async () => {
  datos = archivoEnMemoria();
  crossfit = archivoEnMemoria<SesionCrossfit>([], 'cf-');
  marcas = archivoEnMemoria<MarcaAMano>([], 'pr-');
  const [ladoCliente, ladoServidor] = InMemoryTransport.createLinkedPair();
  const archivos = { sesiones: datos.archivo, crossfit: crossfit.archivo, marcas: marcas.archivo };
  await crearServidor(archivos, () => '<p>vista</p>').connect(ladoServidor);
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
      'borrar_crossfit',
      'borrar_pr',
      'borrar_sesion',
      'corregir_crossfit',
      'corregir_pr',
      'corregir_registro',
      'restaurar_respaldo',
    ]);
    expect(tools).toHaveLength(22);
  });

  it('la gráfica apunta a una vista que el chat puede dibujar', async () => {
    const { tools } = await cliente.listTools();
    const meta = tools.find((t) => t.name === 'grafica_ejercicio')?._meta;
    expect(meta).toEqual({ ui: { resourceUri: 'ui://irongrind/grafica.html' } });
    const { contents } = await cliente.readResource({ uri: 'ui://irongrind/grafica.html' });
    expect(contents[0]).toMatchObject({
      mimeType: 'text/html;profile=mcp-app',
      text: '<p>vista</p>',
    });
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

  it('registra, renombra, borra y recupera un workout de CrossFit', async () => {
    const sesion = {
      fecha: '2026-12-09',
      bloques: [
        {
          formato: 'for_time',
          esquema: [21, 15, 9],
          ejercicios: [{ nombre: 'thrusters', peso: [95] }, { nombre: 'pull-ups' }],
          resultado: { tiempoSeg: 480, aproximado: true },
        },
      ],
    };
    expect((await llamar('crear_crossfit', { sesion })).error).toBe(false);
    expect((await llamar('listar_crossfit')).texto).toContain('Thruster');

    await llamar('corregir_crossfit', { id: 'cf-nueva-1', sesion: { ...sesion, nombre: 'Fran' } });
    expect((await llamar('ver_crossfit', { id: 'cf-nueva-1' })).texto).toContain('Fran');

    await llamar('borrar_crossfit', { id: 'cf-nueva-1' });
    expect(crossfit.sesiones.size).toBe(0);
    expect((await llamar('listar_respaldos')).texto).toContain('Fran');
    await llamar('restaurar_respaldo', { respaldoId: 'cf-respaldo-2' });
    expect(crossfit.sesiones.get('cf-nueva-1')?.nombre).toBe('Fran');
    expect(datos.sesiones.size).toBe(0);
  });

  it('explica en español por qué rechaza un workout', async () => {
    const r = await llamar('crear_crossfit', { sesion: { fecha: 'ayer', bloques: [] } });
    expect(r.error).toBe(true);
    expect(r.texto).toContain('AAAA-MM-DD');
    expect(crossfit.sesiones.size).toBe(0);
  });

  it('anota, corrige, borra y recupera un PR', async () => {
    const marca = { nombre: 'back squats', fecha: '2026-12-11', peso: 225, unidad: 'lb', reps: 1 };
    expect((await llamar('anotar_pr', { marca })).error).toBe(false);
    expect((await llamar('listar_prs')).texto).toContain('"id":"pr-nueva-1"');

    await llamar('corregir_pr', { id: 'pr-nueva-1', marca: { ...marca, peso: 235 } });
    expect((await llamar('ver_pr', { nombre: 'Back squat' })).texto).toContain('"valor":235');

    await llamar('borrar_pr', { id: 'pr-nueva-1' });
    expect(marcas.sesiones.size).toBe(0);
    expect((await llamar('listar_respaldos')).texto).toContain('PR de Back squat');
    await llamar('restaurar_respaldo', { respaldoId: 'pr-respaldo-2' });
    expect(marcas.sesiones.get('pr-nueva-1')?.peso).toBe(235);
    expect(datos.sesiones.size).toBe(0);
  });

  it('no corrige como PR a mano uno que salió de una sesión', async () => {
    const marca = { nombre: 'Deadlift', fecha: '2026-12-11', peso: 315, unidad: 'lb', reps: 1 };
    const r = await llamar('corregir_pr', { id: 'sesion-1', marca });
    expect(r.error).toBe(true);
    expect(r.texto).toContain('se corrigen en su sesión');
  });

  it('le da a la IA el catálogo de ejercicios', async () => {
    expect((await llamar('catalogo_ejercicios')).texto).toContain('Toes-to-bar');
  });
});
