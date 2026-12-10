import {
  instruccionesParaIA,
  leerImportacion,
  type Portapapeles,
  type ResultadoValidacion,
  type Sesion,
  type SesionNueva,
} from '@irongrind/core';
import { useState } from 'react';
import { BotonCopiar } from '../ui/BotonCopiar';
import { clases } from '../ui/clases';
import ui from '../ui/controles.module.css';
import styles from './Importar.module.css';
import { VistaPrevia } from './VistaPrevia';

interface Props {
  existentes: Sesion[];
  portapapeles: Portapapeles;
  alGuardar: (nuevas: SesionNueva[]) => void;
  alCancelar: () => void;
}

export function Importar({ existentes, portapapeles, alGuardar, alCancelar }: Props) {
  const [texto, setTexto] = useState('');
  const [revision, setRevision] = useState<ResultadoValidacion<SesionNueva[]> | null>(null);

  return (
    <section className={ui.tarjeta}>
      <h2 className={ui.titulo2}>Importar rutina</h2>
      <p className={ui.tenue}>Pídele la rutina a tu IA y pega aquí su respuesta.</p>
      <BotonCopiar
        portapapeles={portapapeles}
        texto={instruccionesParaIA()}
        etiqueta="Copiar instrucciones para la IA"
        copiado="Copiadas: pégalas en tu chat"
      />
      <textarea
        className={clases(ui.area, styles.entrada)}
        aria-label="Rutina en formato JSON"
        placeholder='{ "fecha": "2026-01-15", "titulo": … }'
        value={texto}
        onChange={(e) => {
          setTexto(e.target.value);
          setRevision(null);
        }}
      />
      {revision && !revision.ok && <Errores errores={revision.errores} />}
      {revision?.ok && <VistaPrevia nuevas={revision.valor} existentes={existentes} />}
      <div className={ui.fila}>
        <button
          className={clases(ui.boton, ui.primario)}
          onClick={() => {
            if (revision?.ok) alGuardar(revision.valor);
            else setRevision(leerImportacion(texto));
          }}
        >
          {revision?.ok ? 'Guardar' : 'Revisar'}
        </button>
        <button className={ui.boton} onClick={alCancelar}>
          Cancelar
        </button>
      </div>
    </section>
  );
}

function Errores({ errores }: { errores: string[] }) {
  return (
    <div role="alert" className={ui.aviso}>
      <b>No se importó nada. Pásale esto a tu IA para que lo corrija:</b>
      <ul className={styles.lista}>
        {errores.slice(0, 8).map((error, i) => (
          <li key={i}>{error}</li>
        ))}
      </ul>
    </div>
  );
}
