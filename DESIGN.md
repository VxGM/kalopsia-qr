# Design

## Theme
Fanzine fotocopiado: papel de oficina frío, tinta negra y un rojo de risografía. Sin vidrio, sin brillos, sin gradientes suaves. Superficies planas, bordes duros, sombras sólidas desplazadas y marcas de registro fuera de eje.

## Color
| Token | Valor | Uso |
| --- | --- | --- |
| `--paper` | `oklch(0.945 0.004 250)` | Fondo base |
| `--paper-sheet` | `oklch(0.968 0.003 250)` | Bloques y recortes |
| `--ink` | `oklch(0.18 0 0)` | Texto y bordes |
| `--ink-soft` | `oklch(0.43 0 0)` | Texto secundario (≥4.5:1 sobre papel) |
| `--spot` | `oklch(0.55 0.19 30)` | Rojo risografía, relleno de acentos |
| `--spot-deep` | `oklch(0.47 0.17 28)` | Rojo para texto (≥4.5:1) |

Estrategia: **drenched** en papel, con el rojo como única tinta de acento. El negro nunca es `#000` puro: tinta sobre papel tiene cuerpo.

## Typography
- Display: **Staatliches** (`400`) para el nombre y titulares; condensada, de afiche, siempre mayúsculas.
- Texto: **Archivo** (`400/500/700`) para párrafos, etiquetas de enlace y metadatos.
- Máquina de escribir: **Special Elite** (`400`) para sellos, pies y metadatos.

Escala fluida con ratio ≥1.25. h1 `clamp(3.4rem, 15vw, 5.75rem)`, `letter-spacing: 0.005em`. Cuerpo máximo 34ch centrado.

## Spacing & Layout
Escala 4/8/12/16/24/32/48/72. Una sola columna, máx. 560px, composición de collage: foto recortada y rotada, cinta en las esquinas, sello rojo superpuesto y dos bloques de enlace a todo el ancho.

## Components
- **Sello**: caja roja rotada -3°, Staatliches, texto blanco, sombra dura de 2px.
- **Recorte**: hoja blanca con relleno, borde 1px y rotación ligera; cinta translúcida en las esquinas superiores.
- **Bloque enlace**: borde 2px tinta, sombra sólida `6px 6px 0`, icono de marca, título Archivo 700 y metadato. Hover: se levanta 2px; active: se hunde.
- **Colofón**: regla superior y línea de máquina de escribir.

## Motion
Entradas tipo "estampado": `translate` de 9px a 0 con `cubic-bezier(.16,1,.3,1)`, escalonadas 60–80ms. Sin opacidad animada para que el contenido nunca dependa de la animación. `prefers-reduced-motion` desactiva todo.

## Imagery
Foto real de la banda (`public/assets/kalopsia-band.jpg`) tratada con `contrast(1.05) saturate(.92)`, enmarcada como recorte pegado. Sin ilustraciones generadas.

## Print asset
El QR impreso se genera fuera de la web (`qr/kalopsia-qr.png` con zona de silencio de 4 módulos y `qr/kalopsia-qr.svg` vectorial), negro puro sobre blanco para máxima fiabilidad de escaneo.
