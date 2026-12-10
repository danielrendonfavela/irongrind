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
| `--warn` / `--warn-soft` | aviso, algo distinto a lo planeado    | ejercicio cambiado por la alternativa o escalado en CrossFit           |
| `--danger`               | cancelar o cerrar                     | la ✕ que salta el descanso, y nada más                                 |
| `--timer-*`              | la tarjeta de descanso                | blanca con borde grueso en claro, oscura en oscuro; naranja al pasarse |
| `--hoy`                  | hoy, en el calendario                 | lima en los dos modos, con texto oscuro                                |
| `--cumplido`             | día cumplido, en el calendario        | verde oscuro sólido en los dos modos                                   |
| `--velo`                 | lo que queda detrás                   | el fondo oscurecido de las hojas                                       |

El acento es oliva en claro y lima en oscuro (el lima no se lee sobre fondo claro). Lima es para lo
que se toca o se elige; verde, para lo que ya se hizo.

Reglas:

- El acento aparece una o dos veces por pantalla. Si todo es lima, nada destaca.
- El verde nunca decora: solo dice "hecho".
- No se agregan colores. Si hace falta uno nuevo, primero se define aquí qué significa.
- El modo oscuro redefine los mismos tokens; los componentes no saben en qué modo están.

## Tipografía

Una sola familia, Archivo, en dos anchos (la pantalla de entrada es la excepción):

- `--display` con `font-stretch: var(--display-ancho)` (80 %): títulos, números grandes
  (temporizador, reloj) en peso 800 y etiquetas en mayúsculas. Angosta para que los números quepan
  grandes en un iPhone.
- `--body` (ancho normal): todo lo demás.
- Números con `font-variant-numeric: tabular-nums`, para que no "bailen" al cambiar.
- Escala: `--texto-2xs` (11) a `--texto-4xl` (40). No hay tamaños fuera de la escala.

## Espacio y forma

- Espaciado: `--esp-1` (4) a `--esp-10` (40).
- Radios: `--radio-sm` (6) a `--radio-xl` (14). Tarjetas `xl`, controles `lg`, chips y etiquetas
  `sm` o `md`. El menú es una píldora
  (`--radio-pildora`).
- Ancho máximo de contenido: `--ancho-max` (640).
- Bordes de 1 px con `--line`. Sin sombras: la separación la dan el borde y el fondo.

## Contexto de uso

Se usa con una mano, sudado y entre series:

- Todo lo tocable mide al menos `--toque-min` (44 px).
- Las sesiones se eligen en una semana que se desliza; el mes y el año se abren en una hoja. Hoy en
  lima, días cumplidos en verde, el día que se está viendo con contorno y los vacíos apagados, que
  también se pueden tocar.
- Cada día dice qué tiene con un ícono: kettlebell para CrossFit, mancuerna para gym, los dos si hay
  ambos. La diferencia está en la forma, no en el color.
- En un workout de CrossFit, lo escalado muestra lo que pedía el box tachado y, sobre `--warn-soft`,
  lo que se hizo.
- El avance de cada renglón es un anillo con un pedazo por serie y la fracción dentro: lo hecho se
  lee de reojo y no depende solo del color.
- La sesión es una lista: cada renglón abre su pantalla, y abajo quedan fijas las acciones, al
  alcance del pulgar. Nada se busca haciendo scroll por los demás ejercicios.
- La información de la serie actual (peso, reps, descanso) se lee sin hacer zoom.
- El descanso sale como tarjeta flotante abajo y su tiempo es lo más grande de la pantalla. Sin
  texto, salvo cuando toca cambiar de ejercicio.
- Una serie hecha pierde los cuadros de sus campos; siguen siendo editables.
- Respetar las zonas seguras del iPhone (`env(safe-area-inset-*)`).

## Pantalla de entrada

Es la única que presume la marca: no se usa entre series. Un disco de pesas con un anillo para
entreno, comida y cuerpo, el nombre en relieve y la frase "Todo suma.".

- Letra propia, `--marca` (Big Shoulders Display), y colores propios, `--entrada-*`. No se usan en el
  resto de la app.
- El volumen se dibuja con tintas planas (canto, surco y luz). Sigue sin haber degradados ni sombras.
- Al abrirla, el disco entra rodando, los anillos giran a su lugar y suben el nombre y el botón. Pasa
  una vez, dura menos de dos segundos y no corre con `prefers-reduced-motion`.

## Gráficas

Una curva de acento sobre guías de `--line`, con el área en el mismo color muy tenue (sólido, sin
degradado). Se toca un punto y arriba se lee su valor y su fecha, grandes: no hay globos flotantes ni
una lista aparte. `prs/Grafica.tsx` solo recibe fechas y números.

## Menú de pestañas

Flota abajo, redondeado y **sólido** (sin vidrio ni transparencia), con Workouts, PRs y Ajustes. No
desaparece nunca; solo una hoja abierta lo tapa.

- Cada pestaña lleva ícono y texto. La activa tiene fondo y letra más gruesa: no depende del color.
- Se encoge al deslizar hacia abajo y vuelve al subir o al tocarlo.
- La acción principal de la pantalla ("Empezar sesión", el descanso) queda fija justo encima. Cada
  pie deja su hueco con `--hueco-menu`.
- Los menús y selectores son hojas que suben desde abajo, no listas del navegador.

## Movimiento

Solo para retroalimentación: la barra de progreso avanza, la serie se marca, la tarjeta de descanso
y las hojas suben, cada pantalla de la sesión entra por el lado al que se va, una serie entra o sale al
agregarla o quitarla, y en el menú la marca se desliza a la pestaña elegida. Nada se anima para
decorar, salvo la pantalla de entrada, y todo se desactiva con `prefers-reduced-motion`.

## Íconos

SVG de trazo, del mismo grosor que la palomita de "serie hecha" (más fino en la kettlebell y la
mancuerna del calendario, que a su tamaño se empastan). Sin emojis.
