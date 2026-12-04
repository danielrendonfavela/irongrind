import { registerSW } from 'virtual:pwa-register';

/**
 * Instala la versión nueva en cuanto se descarga, pero solo si todavía no se ha tocado nada: así
 * se ve al abrir la app y nunca la recarga a media sesión. Si ya se está usando, entra la
 * siguiente vez.
 */
export function mantenerAlDia(): void {
  let enUso = false;
  const marcar = () => {
    enUso = true;
  };
  window.addEventListener('pointerdown', marcar, { once: true });
  window.addEventListener('keydown', marcar, { once: true });
  const actualizar = registerSW({
    onNeedRefresh() {
      if (!enUso) void actualizar(true);
    },
  });
}
