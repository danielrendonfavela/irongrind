import type { MarcaAMano, MarcaRepository, MarcasGuardadas } from '@irongrind/core';

export function crearMarcasDemo(): MarcaRepository {
  let guardadas: MarcasGuardadas = { marcas: [], ilegibles: [] };
  const observadores = new Set<(g: MarcasGuardadas) => void>();
  const publicar = (marcas: MarcaAMano[]) => {
    guardadas = { marcas, ilegibles: [] };
    observadores.forEach((avisar) => {
      avisar(guardadas);
    });
  };
  return {
    observar(alCambiar) {
      observadores.add(alCambiar);
      alCambiar(guardadas);
      return () => {
        observadores.delete(alCambiar);
      };
    },
    crear(marca) {
      publicar([...guardadas.marcas, { ...marca, id: `demo-${String(Date.now())}` }]);
      return Promise.resolve();
    },
    borrar(id) {
      publicar(guardadas.marcas.filter((m) => m.id !== id));
      return Promise.resolve();
    },
  };
}
