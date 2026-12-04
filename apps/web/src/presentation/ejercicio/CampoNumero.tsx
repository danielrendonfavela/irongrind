import { useState } from 'react';
import { leerNumero } from './numero';

interface Props {
  etiqueta: string;
  valor: number | null;
  entero?: boolean;
  alCambiar: (valor: number | null) => void;
}

/** Mientras se edita muestra lo tecleado tal cual, para no reescribir "22." a "22". */
export function CampoNumero({ etiqueta, valor, entero = false, alCambiar }: Props) {
  const [borrador, setBorrador] = useState<string | null>(null);
  return (
    <input
      aria-label={etiqueta}
      inputMode={entero ? 'numeric' : 'decimal'}
      placeholder="—"
      value={borrador ?? valor ?? ''}
      onFocus={(e) => {
        e.target.select();
      }}
      onChange={(e) => {
        setBorrador(e.target.value);
        alCambiar(leerNumero(e.target.value, entero));
      }}
      onBlur={() => {
        setBorrador(null);
      }}
    />
  );
}
