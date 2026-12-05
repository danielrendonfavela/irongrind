import { describe, expect, it } from 'vitest';
import { ventanaDeFechas } from './ventanaDeFechas';

const sesion = (dia: number) => ({
  id: String(dia),
  plan: { fecha: `2026-12-${String(dia).padStart(2, '0')}` },
});
const sesiones = [6, 2, 5, 1, 4, 3].map(sesion);
const ids = (abierta: string) => ventanaDeFechas(sesiones, abierta, 4).map((s) => s.id);

describe('tira de fechas', () => {
  it('muestra las rutinas más recientes en orden de fecha', () => {
    expect(ids('6')).toEqual(['3', '4', '5', '6']);
    expect(ids('4')).toEqual(['3', '4', '5', '6']);
  });

  it('nunca deja fuera la rutina abierta, aunque sea vieja', () => {
    expect(ids('2')).toEqual(['2', '3', '4', '5']);
  });

  it('muestra las que haya cuando son pocas', () => {
    expect(ventanaDeFechas([sesion(2), sesion(1)], '2', 4).map((s) => s.id)).toEqual(['1', '2']);
  });
});
