import type { Pantalla } from '@irongrind/core';

export const pantalla: Pantalla = {
  async mantenerEncendida() {
    const bloqueo = await navigator.wakeLock.request('screen');
    return () => void bloqueo.release();
  },
};
