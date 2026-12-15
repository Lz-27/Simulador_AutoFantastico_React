---
name: Pulso
description: Simulador 3D de un NE555 astable, un CD4017 en ÷6 y seis LED, con fuente CV/CC, osciloscopio y perillas en vivo.
colors:
  primary: "#ffb45f"
  primary-contrast: "#1a1106"
  primary-soft: "rgba(255, 180, 95, 0.13)"
  primary-line: "rgba(255, 180, 95, 0.38)"
  bg: "#080b10"
  stage: "#0a0e14"
  panel: "#0f141c"
  panel-raised: "#141b25"
  panel-inset: "#0a0f16"
  scope-bg: "#070b10"
  text: "#eef2f8"
  muted: "#98a4b7"
  faint: "#758196"
  line: "rgba(226, 236, 248, 0.085)"
  line-strong: "rgba(226, 236, 248, 0.16)"
  cyan: "#5fe0e6"
  blue: "#6aa8ff"
  violet: "#c08cff"
  green: "#63e6a4"
  red: "#ff7272"
  yellow: "#ffd86a"
  led-blue: "#3d7bff"
  led-red: "#ff3b3b"
typography:
  display:
    fontFamily: "Space Grotesk Variable, Space Grotesk, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 600
    lineHeight: 1.08
    letterSpacing: "-0.03em"
  readout:
    fontFamily: "Space Grotesk Variable, Space Grotesk, system-ui, sans-serif"
    fontSize: "28px"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "-0.035em"
  section-label:
    fontFamily: "Space Grotesk Variable, Space Grotesk, system-ui, sans-serif"
    fontSize: "10.5px"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "0.12em"
  data:
    fontFamily: "IBM Plex Mono, ui-monospace, monospace"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.3
    letterSpacing: "0em"
  micro:
    fontFamily: "IBM Plex Mono, ui-monospace, monospace"
    fontSize: "9.5px"
    fontWeight: 400
    lineHeight: 1.3
    letterSpacing: "0.03em"
rounded:
  sm: "5px"
  md: "8px"
  lg: "12px"
  pill: "999px"
spacing:
  xxs: "4px"
  xs: "8px"
  sm: "10px"
  md: "14px"
  lg: "20px"
components:
  panel:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.text}"
    rounded: "0px"
    padding: "9px 20px"
  card:
    backgroundColor: "{colors.panel-raised}"
    textColor: "{colors.muted}"
    rounded: "{rounded.md}"
    padding: "6px 9px"
  knob:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.text}"
    rounded: "{rounded.md}"
    size: "52px"
  primary-button:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-contrast}"
    rounded: "{rounded.md}"
    height: "32px"
    padding: "0 13px"
  icon-button:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.muted}"
    rounded: "{rounded.md}"
    size: "32px"
  segment-active:
    backgroundColor: "{colors.primary-soft}"
    textColor: "{colors.primary}"
    rounded: "7px"
    padding: "6px 9px"---

## Overview

Pulso es un instrumento de laboratorio, no una landing. La superficie es **Operate**: el visitante llega a entender y experimentar cómo la constante RC del 555 define la frecuencia y cómo el CD4017 reparte los pulsos entre seis LED. La fuente de laboratorio, sus displays y sus avisos forman parte del mismo lenguaje: datos en mono, cromo sobrio y color reservado para la señal.

La escena 3D es la protagonista; el panel lateral es una consola de medición densa y silenciosa. El cromo flota sobre el escenario como una etiqueta de banco de pruebas: bordes finos, fondo casi opaco, tipografía mono para todo lo que sea dato.

Dos temas comparten la misma estructura: **noche de laboratorio** (por defecto) y **mesa clara**. El ámbar `--primary` es el único acento de interacción; los colores de señal (cian, azul, violeta) y los LED (azul/rojo) se reservan para datos eléctricos.

## Colors

- **Ámbar de acción** — `--accent` (token `primary`): botón principal, aguja de perilla, cifras decimales, foco. Nunca como fondo de áreas grandes.
- **Superficies** — `bg` (marco), `stage` (escenario), `panel` (consola), `panel-raised` (tarjetas), `panel-inset` (bits y campos). Los bordes usan `line` y `line-strong`; el panel se separa del escenario con una sombra direccional, no con un borde grueso.
- **Texto** — `text` para lecturas y títulos; `muted` para etiquetas; `faint` para metadatos y ayudas. Sobre fondos compuestos, subir a `muted` o `text` si el contraste baja de 4.5:1.
- **Señales** — `cyan` Vc/Q0, `blue` OUT/Q1, `violet` Q2, `green` estado correcto, `red` peligro, `yellow` advertencia. No se usan como decoración.
- **Tema claro** — mismas claves con valores cálidos: fondo `#e7e3da`, panel `#f5f2eb`, tinta `#1b2027`, ámbar profundo `#8f5300`. Los LED conservan sus colores físicos.

## Typography

- **Space Grotesk** para marca, títulos de sección y la lectura grande de frecuencia. La lectura usa cifras tabulares y `letter-spacing` negativo; las secciones van en mayúsculas con tracking amplio.
- **IBM Plex Mono** para todo dato: valores de perilla, telemetría, bits, leyenda del osciloscopio, atajos y fórmulas.
- Jerarquía por tamaño y color, no por peso: 19px marca → 28px lectura → 12px dato → 10.5px etiqueta → 9.5px micro. Ningún texto funcional baja de 9.5px; los datos críticos viven entre 11 y 12px.
- Los números siempre usan `font-variant-numeric: tabular-nums` para que no bailen a 10 Hz.

## Layout

- Escritorio: rejilla de dos columnas, escenario flexible + consola de 360–408px, altura `100dvh`. La consola tiene cabecera fija, cuerpo con scroll y pie fijo.
- El cuerpo del panel ordena: cadena de señal → telemetría → perillas → osciloscopio → avisos → explicación. A 1440×900 caben las perillas, el osciloscopio completo y el aviso de estado sin scroll.
- Móvil (≤980px): una columna, escenario `48svh` arriba y consola debajo. El pie de atajos se oculta en ≤600px.
- Escenario: toolbar arriba a la derecha, pista de interacción abajo a la izquierda y dock centrado abajo. Nada tapa la protoboard.
- Ritmo: secciones separadas por una línea de 1px y 9px de padding vertical; dentro de cada sección, 8–12px entre bloques.

## Elevation & Depth

La profundidad viene de la escena 3D y de tres niveles de superficie, no de sombras apiladas:

1. Escenario (fondo, viñeta radial sutil).
2. Cromo flotante (toolbar, dock, pista): borde `line-strong`, fondo `panel`, sombra `--shadow-panel`.
3. Consola: borde izquierdo y sombra direccional hacia el escenario.

Las tarjetas internas (avisos, nodos de señal) usan `panel-raised` con borde `line`; no se anidan tarjetas dentro de tarjetas. El canvas aparece con un fundido de 0.8s cuando la escena está lista.

## Shapes

- Radios: 5px para bits y etiquetas 3D, 8px para tarjetas, botones y perillas, 12px para toolbar/dock, píldora para el estado.
- La perilla es un dial circular con ticks, arco ámbar y aguja; el LED del panel es un punto de 8px con halo.
- Las líneas de señal son de 1px; los pulsos viajan como puntos de 4px. Nada de formas orgánicas ni degradados decorativos.

## Components

- **Perilla**: arrastre vertical/horizontal (Shift = fino), rueda, flechas, PageUp/PageDown, Home/End y doble clic para el valor por defecto. `role="slider"` con `aria-valuetext` formateado. Al arrastrar, el valor pasa de ámbar a texto.
- **Osciloscopio**: canvas con rejilla tenue, Vc en ámbar y las cinco señales digitales en sus colores; leyenda mono y ventana temporal (`7 T · 4.61 s`). Se congela al pausar sin perder la traza.
- **Telemetría**: lectura de frecuencia a la derecha, seis celdas en tres columnas y secuencia de bits QC/QB/QA con la fila de LED. El LED activo se enciende en el panel y en la protoboard.
- **Toolbar**: vistas segmentadas (Perspectiva/Superior/Frontal), etiquetas, órbita automática, tema y modo cine. Botón activo con fondo `accent-soft` y borde `accent-line`.
- **Dock**: Pausar/Reanudar como acción primaria; reiniciar, recentrar, alejar y acercar como iconos de 32px con `aria-label` y `title`.
- **Avisos**: tarjeta compacta con icono; verde para rango seguro, ámbar para advertencia, rojo para peligro. El texto explica la consecuencia, no solo el estado.

## Do's and Don'ts

- **Sí**: mantener el ámbar escaso y dejar que la escena 3D lleve el color.
- **Sí**: usar mono + cifras tabulares para cualquier valor que cambie en vivo.
- **Sí**: conservar los rangos eléctricos y las ecuaciones del montaje original.
- **Sí**: validar a 1440×900 y 390×844, en ambos temas, con la escena ya renderizada.
- **No**: añadir tarjetas dentro de tarjetas, degradados de fondo o sombras difusas grandes.
- **No**: usar el pulso animado para decorar; solo indica simulación activa y se detiene al pausar.
- **No**: bajar de 9.5px en etiquetas funcionales ni de 11px en datos críticos.
- **No**: sustituir el vocabulario del laboratorio (Vc, Vcc, QA, ÷6, flanco) por metáforas.
