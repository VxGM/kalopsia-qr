# Design

## Theme
Cabina de arcade en penumbra. Negro casi puro, rojo de neón de la casa y blanco de contraste. Superficies planas con esquinas cortadas, marcos de HUD, rejilla tenue y scanlines de CRT.

## Color
| Token | Valor | Uso |
| --- | --- | --- |
| `--void` | `#050506` | Fondo base |
| `--panel` | `#0b0b0d` | Filas y paneles |
| `--line` | `rgba(255,255,255,.16)` | Bordes y rejilla |
| `--ink` | `#f2f2f2` | Texto principal |
| `--muted` | `#9a9aa2` | Texto secundario (≥4.5:1 sobre negro) |
| `--red` | `#f20201` | Acento y relleno de selección (rojo exacto del logo) |
| `--red-deep` | `#b30100` | Sombra y degradados del acento |

Textos sobre rojo van en negro (4.6:1). El rojo sobre negro también pasa AA (4.6:1).

## Typography
- Display: **Squada One** para números de menú, cifras y titulares.
- UI: **Chakra Petch** (`400/500/600/700`) para cuerpo, etiquetas de HUD y nombres de canal.

Escala: HUD `0.68rem` con tracking `.18em`; título de canal `1.25rem`; números `1.9rem`. Cuerpo máximo 42ch.

## Layout
Mobile first: la base es el teléfono (320–479px, padding con safe-area insets, filas de 72px) y desde 480px crecen tipografía, iconos y espaciado. Una columna, máx. 560px, centrada, con el mismo orden en todos los tamaños.

## Components
- **Placa de logo**: contenedor rojo `#f20201` con el logo en `object-fit: cover` a `1424 / 332`, fundido con el fondo de la imagen.
- **Tarjeta de jugador**: foto a `4 / 3` con filtro monocromo, marco de 1px, esquinas de HUD y etiqueta roja "P1".
- **Fila de menú**: número Squada, icono, nombre y subtítulo; borde superior de 1px; al seleccionar se rellena de rojo con texto negro y esquina cortada.
- **HUD**: línea superior con punto rojo palpitante y metadatos a la derecha.

## Motion
Entrada escalonada desde abajo (`translate` + `clip-path`), 60–80ms entre filas, sin animar opacidad. Punto "live" con pulso suave. Hover de fila con desplazamiento de 2px. `prefers-reduced-motion` desactiva todo.

## Imagery
Foto real `public/assets/Foto-Kalopsia.jpeg` en monocromo con `contrast(1.08)` y viñeta roja sutil. Logo real `public/assets/Logo-Kalopsia.jpeg` sobre placa roja.

## Print asset
El QR impreso se genera fuera de la web (`qr/kalopsia-qr.png` y `.svg`), negro sobre blanco, con zona de silencio de 4 módulos.
