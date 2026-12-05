# Sistema visual de IronGrind

IronGrind se ve como una hoja de entrenamiento: densa en datos, legible a un brazo de distancia y con un
solo color que pide acción. Los valores están en `apps/web/src/presentation/styles/tokens.css`; este
documento explica para qué sirve cada uno. Origen: `legacy/Rack.html`.

## Color: cada uno tiene un significado

| Token                    | Significa                             | Se usa en                                                              |
| ------------------------ | ------------------------------------- | ---------------------------------------------------------------------- |
| `--bg`                   | fondo de la página                    | detrás de todo                                                         |
| `--surface`              | una tarjeta o control                 | tarjetas de ejercicio, botones secundarios                             |
| `--sunk`                 | algo hundido o de solo lectura        | etiquetas de prescripción, "última vez", barra de progreso vacía       |
| `--fg`                   | texto principal                       | títulos, números                                                       |
| `--muted`                | texto secundario                      | indicaciones, encabezados de tabla                                     |
| `--line`                 | bordes                                | tarjetas, inputs                                                       |
| `--accent`               | la acción principal o lo seleccionado | "Empezar sesión", opción elegida                                       |
| `--done` / `--done-soft` | hecho                                 | series marcadas, ejercicio completo, descanso cumplido                 |
| `--warn` / `--warn-soft` | aviso, algo distinto a lo planeado    | ejercicio cambiado por la alternativa                                  |
| `--danger`               | cancelar o cerrar                     | la ✕ que salta el descanso, y nada más                                 |
| `--timer-*`              | la tarjeta de descanso                | blanca con borde grueso en claro, oscura en oscuro; naranja al pasarse |
| `--hoy`                  | hoy, en el calendario                 | lima en los dos modos, con texto oscuro                                |
| `--cumplido`             | día cumplido, en el calendario        | verde oscuro sólido con palomita en los dos modos                      |
| `--velo`                 | lo que queda detrás                   | el fondo oscurecido de las hojas                                       |

El acento es oliva en claro y lima en oscuro (el lima no se lee sobre fondo claro). Lima es para lo
que se toca o se elige; verde, para lo que ya se hizo.

Reglas:

- El acento aparece una o dos veces por pantalla. Si todo es lima, nada destaca.
- El verde nunca decora: solo dice "hecho".
- No se agregan colores. Si hace falta uno nuevo, primero se define aquí qué significa.
- El modo oscuro redefine los mismos tokens; los componentes no saben en qué modo están.

## Tipografía

Una sola familia, Archivo, en dos anchos:

- `--display` con `font-stretch: var(--display-ancho)` (80 %): títulos, números grandes
  (temporizador, reloj) en peso 800 y etiquetas en mayúsculas. Angosta para que los números quepan
  grandes en un iPhone.
- `--body` (ancho normal): todo lo demás.
- Números con `font-variant-numeric: tabular-nums`, para que no "bailen" al cambiar.
- Escala: `--texto-2xs` (11) a `--texto-4xl` (40). No hay tamaños fuera de la escala.

## Espacio y forma

- Espaciado: `--esp-1` (4) a `--esp-10` (40).
- Radios: `--radio-sm` (6) a `--radio-xl` (14). Tarjetas `xl`, controles `lg`, chips y etiquetas
  `sm` o `md`.
- Ancho máximo de contenido: `--ancho-max` (640).
- Bordes de 1 px con `--line`. Sin sombras: la separación la dan el borde y el fondo.

## Contexto de uso

Se usa con una mano, sudado y entre series:

- Todo lo tocable mide al menos `--toque-min` (44 px).
- Las rutinas se eligen en una semana que se desliza; el mes y el año se abren en una hoja. Hoy en
  lima, días cumplidos en verde, la rutina que se está viendo con contorno y los vacíos apagados.
- El avance de cada renglón es un anillo con un pedazo por serie y la fracción dentro: lo hecho se
  lee de reojo y no depende solo del color.
- La sesión es una lista: cada renglón abre su pantalla, y abajo quedan fijas las acciones, al
  alcance del pulgar. Nada se busca haciendo scroll por los demás ejercicios.
- La información de la serie actual (peso, reps, descanso) se lee sin hacer zoom.
- El descanso sale como tarjeta flotante abajo y su tiempo es lo más grande de la pantalla. Sin
  texto, salvo cuando toca cambiar de ejercicio.
- Una serie hecha pierde los cuadros de sus campos; siguen siendo editables.
- Respetar las zonas seguras del iPhone (`env(safe-area-inset-*)`).

## Movimiento

Solo para retroalimentación: la barra de progreso avanza, la serie se marca y la tarjeta de
descanso
las hojas suben, cada pantalla de la sesión entra por el lado al que se va, y una serie entra o sale al agregarla o
quitarla. Nada se anima para
decorar, y todo se desactiva con `prefers-reduced-motion`.

## Íconos

SVG de trazo, del mismo grosor que la palomita de "serie hecha". Sin emojis.
