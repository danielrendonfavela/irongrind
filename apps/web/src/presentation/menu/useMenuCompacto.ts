import { useEffect, useState } from 'react';

/** Lo mínimo que hay que deslizar para que cuente: evita que el menú tiemble con el dedo quieto. */
const UMBRAL = 8;

/** El menú se encoge mientras se baja a leer, y vuelve a su tamaño al subir o al tocarlo. */
export function useMenuCompacto() {
  const [compacto, setCompacto] = useState(false);
  useEffect(() => {
    let anterior = window.scrollY;
    const alDeslizar = () => {
      const fin = document.documentElement.scrollHeight - window.innerHeight;
      // El rebote del iPhone al llegar al final no es subir.
      const y = Math.max(0, Math.min(window.scrollY, fin));
      if (Math.abs(y - anterior) < UMBRAL && y > 0) return;
      setCompacto(y > anterior);
      anterior = y;
    };
    window.addEventListener('scroll', alDeslizar, { passive: true });
    return () => {
      window.removeEventListener('scroll', alDeslizar);
    };
  }, []);
  return {
    compacto,
    agrandar: () => {
      setCompacto(false);
    },
  };
}
