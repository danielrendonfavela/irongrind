import { cargaAl } from '@irongrind/core';
import { useState } from 'react';
import { clases } from '../ui/clases';
import ui from '../ui/controles.module.css';
import styles from './Prs.module.css';

const COMUNES = [25, 50, 65, 75, 85, 95, 100, 110];
const MAYOR = 200;
const INICIAL = 75;

const acotar = (p: number) => Math.min(MAYOR, Math.max(1, p));

/** "No pases del 75%": cuánto cargar, para cualquier porcentaje del 1 al 200. */
export function Calculadora({ maximo }: { maximo: number }) {
  // El texto puede quedar vacío mientras se escribe otro número.
  const [texto, setTexto] = useState(String(INICIAL));
  const porcentaje = Number(texto);
  const poner = (p: number) => {
    setTexto(String(acotar(p)));
  };
  return (
    <>
      <div className={clases(ui.tarjeta, styles.calculadora)}>
        <output className={styles.carga}>
          {porcentaje ? cargaAl(maximo, porcentaje) : '—'}
          <small> lb</small>
        </output>
        <Porcentaje texto={texto} setTexto={setTexto} />
      </div>
      <Rapidos maximo={maximo} porcentaje={porcentaje} alElegir={poner} />
    </>
  );
}

/** El número se puede escribir, o mover de cinco en cinco. */
function Porcentaje({ texto, setTexto }: { texto: string; setTexto: (texto: string) => void }) {
  const porcentaje = Number(texto);
  const paso = (cuanto: number) => (
    <button
      className={ui.boton}
      aria-label={`${cuanto < 0 ? 'Bajar' : 'Subir'} 5 por ciento`}
      onClick={() => {
        setTexto(String(acotar(porcentaje + cuanto)));
      }}
    >
      {cuanto < 0 ? '−5' : '+5'}
    </button>
  );
  return (
    <div className={styles.porcentaje}>
      {paso(-5)}
      <label className={styles.campo}>
        <input
          aria-label="Porcentaje"
          inputMode="numeric"
          value={texto}
          onFocus={(e) => {
            e.target.select();
          }}
          onChange={(e) => {
            const digitos = e.target.value.replace(/\D/g, '');
            setTexto(digitos && String(Math.min(MAYOR, Number(digitos))));
          }}
          onBlur={() => {
            if (!porcentaje) setTexto(String(INICIAL));
          }}
        />
        %
      </label>
      {paso(5)}
    </div>
  );
}

function Rapidos(props: { maximo: number; porcentaje: number; alElegir: (p: number) => void }) {
  return (
    <div className={styles.rapidos}>
      {COMUNES.map((p) => (
        <button
          key={p}
          className={clases(ui.chip, styles.rapido)}
          aria-pressed={p === props.porcentaje}
          onClick={() => {
            props.alElegir(p);
          }}
        >
          <span>{p}%</span>
          <b>{cargaAl(props.maximo, p)}</b>
        </button>
      ))}
    </div>
  );
}
