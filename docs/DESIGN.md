# Sistema visual de IronGrind

IronGrind se ve como una hoja de entrenamiento: densa en datos, legible a un brazo de distancia y con un
solo color que pide acción. Los valores están en `apps/web/src/presentation/styles/tokens.css`; este
documento explica para qué sirve cada uno. Origen: `legacy/Rack.html`.

## Color: cada uno tiene un significado

| Token                    | Significa                             | Se usa en                                                        |
| ------------------------ | ------------------------------------- | ---------------------------------------------------------------- |
| `--bg`                   | fondo de la página                    | detrás de todo                                                   |
| `--surface`              | una tarjeta o control                 | tarjetas de ejercicio, botones secundarios                       |
| `--sunk`                 | algo hundido o de solo lectura        | etiquetas de prescripción, "última vez", barra de progreso vacía |
| `--fg`                   | texto principal                       | títulos, números                                                 |
| `--muted`                | texto secundario                      | indicaciones, encabezados de tabla                               |
| `--line`                 | bordes                                | tarjetas, inputs                                                 |
| `--accent`               | la acción principal o lo seleccionado | "Empezar sesión", opción elegida                                 |
| `--done` / `--done-soft` | hecho                                 | series marcadas, ejercicio completo, descanso cumplido           |
| `--warn` / `--warn-soft` | aviso, algo distinto a lo planeado    | ejercicio cambiado por la alternativa                            |

Reglas:

- El acento aparece una o dos veces por pantalla. Si todo es azul, nada destaca.
- El verde nunca decora: solo dice "hecho".
- No se agregan colores. Si hace falta uno nuevo, primero se define aquí qué significa.
- El modo oscuro redefine los mismos tokens; los componentes no saben en qué modo están.

## Tipografía

- `--display` (Barlow Condensed): títulos, números grandes (temporizador, reloj) y etiquetas en
  mayúsculas. Condensada para que los números quepan grandes en un iPhone.
- `--body` (Inter): todo lo demás.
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
- La información de la serie actual (peso, reps, descanso) se lee sin hacer zoom.
- El temporizador de descanso está siempre visible abajo y es lo más grande de la pantalla.
- Respetar las zonas seguras del iPhone (`env(safe-area-inset-*)`).

## Movimiento

Solo para retroalimentación: la barra de progreso avanza y la serie se marca. Nada se anima para
decorar, y todo se desactiva con `prefers-reduced-motion`.

## Íconos

SVG de trazo, del mismo grosor que la palomita de "serie hecha". Sin emojis.
