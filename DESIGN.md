# Design

## Theme
Fanzine fotocopiado: papel de oficina frío, tinta negra y un rojo de risografía. Sin vidrio, sin brillos, sin gradientes suaves. Superficies planas, bordes duros, sombras sólidas desplazadas y marcas de registro fuera de eje.

## Color
| Token | Valor | Uso |
| --- | --- | --- |
| `--paper` | `oklch(0.945 0.004 250)` | Fondo base |
| `--paper-deep` | `oklch(0.905 0.005 250)` | Paneles y bloques secundarios |
| `--ink` | `oklch(0.18 0 0)` | Texto y bordes |
| `--ink-soft` | `oklch(0.42 0 0)` | Texto secundario (≥4.5:1 sobre papel) |
| `--spot` | `oklch(0.55 0.19 30)` | Rojo risografía, relleno de acentos |
| `--spot-deep` | `oklch(0.47 0.17 28)` | Rojo para texto (≥4.5:1) |

Estrategia: **drenched** en papel, con el rojo como única tinta de acento. El negro nunca es `#000` puro: tinta sobre papel tiene cuerpo.

## Typography
- Display: **Staatliches** (`400`) para el nombre y titulares; condensada, de afiche, siempre mayúsculas.
- Texto: **Archivo** (`400/500/700`) para párrafos, formularios y botones.
- Etiquetas: **Special Elite** (`400`) como máquina de escribir gastada para sellos, notas y metadatos.

Escala fluida con ratio ≥1.25. h1 `clamp(3.2rem, 13vw, 5.75rem)`, `letter-spacing: 0.01em` (Staatliches ya es estrecha). Cuerpo máximo 62ch.

## Spacing & Layout
Escala 4/8/12/16/24/32/48/72. Landing de una columna, máx. 560px, composición de collage: foto recortada y rotada, sello rojo superpuesto, dos bloques de enlace a todo el ancho. Estudio QR en dos columnas (`grid-template-columns: 1.05fr .95fr`) que colapsa a una en 820px.

## Components
- **Bloque enlace**: borde 2px tinta, sombra sólida `6px 6px 0`, icono de marca, título Archivo 700 y metadato. Hover: se levanta 2px; active: se hunde.
- **Sello**: caja roja rotada -3°, Staatliches, texto blanco.
- **Recorte**: hoja blanca con relleno, borde 1px y rotación ligera; cinta adhesiva translúcida en las esquinas.
- **Inputs**: borde 2px tinta, fondo papel, foco rojo de 3px con offset.
- **Botones QR**: primario rojo sólido, secundario borde tinta; ambos con sombra dura.

## Motion
Entradas tipo "estampado": `scale(1.04) → 1` con `cubic-bezier(.16,1,.3,1)`, escalonadas 80ms. Sin parallax ni loops. `prefers-reduced-motion` desactiva todo.

## Imagery
Foto real de la banda (`public/assets/kalopsia-band.jpg`) tratada con `contrast(1.05) saturate(.9)`, enmarcada como recorte pegado. Sin ilustraciones generadas.
