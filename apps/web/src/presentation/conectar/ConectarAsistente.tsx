import type { ConexionAsistente } from '@irongrind/core';
import { useState } from 'react';
import { clases } from '../ui/clases';
import ui from '../ui/controles.module.css';

interface Props {
  solicitud: string;
  nombre: string;
  conexion: ConexionAsistente;
}

/*
 * El permiso se da con un toque, nunca solo: si alguien enviara un enlace con su propia solicitud,
 * completarla sin preguntar le daría acceso a estas sesiones.
 */
export function ConectarAsistente({ solicitud, nombre, conexion }: Props) {
  const [estado, setEstado] = useState<{ enviando: boolean; error?: string }>({ enviando: false });

  async function permitir() {
    setEstado({ enviando: true });
    try {
      window.location.assign(await conexion.completar(solicitud));
    } catch (error) {
      const mensaje = error instanceof Error ? error.message : 'No se pudo conectar.';
      setEstado({ enviando: false, error: mensaje });
    }
  }

  return (
    <section className={ui.tarjeta}>
      <h1 className={ui.titulo2}>Conectar tu asistente</h1>
      <p>
        Vas a dar acceso a las sesiones de {nombre}: leerlas, crear rutinas y, pidiéndote permiso,
        corregirlas o borrarlas.
      </p>
      <p className={ui.aviso}>
        Continúa solo si acabas de iniciar la conexión desde tu IA. Si llegaste por un enlace que te
        enviaron, cancela.
      </p>
      {estado.error && (
        <p role="alert" className={ui.aviso}>
          {estado.error}
        </p>
      )}
      <div className={ui.fila}>
        <button
          className={clases(ui.boton, ui.primario)}
          onClick={() => {
            if (!estado.enviando) void permitir();
          }}
        >
          {estado.enviando ? 'Conectando…' : 'Continuar'}
        </button>
        <a className={ui.boton} href="/">
          Cancelar
        </a>
      </div>
    </section>
  );
}
