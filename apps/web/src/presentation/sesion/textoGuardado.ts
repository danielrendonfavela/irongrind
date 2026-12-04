import type { EstadoGuardado } from './useRegistro';

export function textoGuardado(estado: EstadoGuardado): string {
  switch (estado.tipo) {
    case 'sinCambios':
      return 'Los cambios se guardan solos.';
    case 'pendiente':
      return 'Guardando…';
    case 'subiendo':
      return 'Guardado en el teléfono; se sube cuando haya señal.';
    case 'guardado':
      return `Guardado ${estado.hora.toLocaleTimeString('es-MX', { hour: 'numeric', minute: '2-digit' })}`;
    case 'error':
      return 'No se pudo guardar. Revisa tu último cambio y vuelve a intentarlo.';
  }
}
