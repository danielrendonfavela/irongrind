import type { GraficaDeEjercicio } from '@irongrind/core';
import { App } from '@modelcontextprotocol/ext-apps';
import { dibujar, escapar } from './dibujo';

/* Lo que corre dentro del recuadro que el chat abre para `grafica_ejercicio`. */

const app = new App({ name: 'irongrind-grafica', version: '1.0.0' }, {});

const pintar = (html: string) => {
  document.body.innerHTML = html;
};

const usarTema = (tema: string | undefined) => {
  if (tema) document.documentElement.dataset['theme'] = tema;
};

app.addEventListener('toolresult', ({ structuredContent, content, isError }) => {
  const [primero] = content;
  if (isError || !structuredContent) {
    pintar(`<p>${escapar(primero?.type === 'text' ? primero.text : 'No hay datos.')}</p>`);
    return;
  }
  pintar(dibujar(structuredContent as unknown as GraficaDeEjercicio));
});

app.addEventListener('toolcancelled', () => {
  pintar('<p>Se canceló la consulta.</p>');
});

app.addEventListener('hostcontextchanged', ({ theme }) => {
  usarTema(theme);
});

await app.connect();
usarTema(app.getHostContext()?.theme);
