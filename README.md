# Simulador AutoFantastico React

Simulador 3D interactivo de un **NE555 astable** que alimenta un **SN74LS90 en configuración ÷6** y seis LED. Incluye osciloscopio en vivo, telemetría y perillas para experimentar con la constante RC.

## Ejecutar

```bash
pnpm install
pnpm dev
```

Abre `http://localhost:5173`.

## Scripts

- `pnpm dev` — servidor de desarrollo con HMR.
- `pnpm build` — build de producción en `dist/`.
- `pnpm preview` — sirve el build.
- `pnpm lint` — Oxlint.

## Qué incluye

- Protoboard 3D con cableado, integrados, resistencias con código de colores, diodos, capacitor, LED y fuente.
- Simulación determinista: `t_alto = ln2·(R1+R2)·C`, `t_bajo = ln2·R2·C`, contador en el flanco de bajada.
- Seis perillas accesibles (arrastre, rueda, flechas y doble clic para reiniciar).
- Osciloscopio con Vc, OUT, QA, QB y QC.
- Temas claro y oscuro, vista cinematográfica y etiquetas 3D con anti-solape.
- Atajos: `Espacio` pausa, `R` reinicia, `0` centra la vista, `L` etiquetas, `F` solo 3D, `T` tema, `O` órbita, `1/2/3` vistas.

## Arquitectura

- `src/components/` — UI React y controles.
- `src/lib/simulation.js` — modelo eléctrico y del contador.
- `src/lib/scene/` — motor Three.js, geometría y texturas procedurales.
- `src/styles/` — tokens y sistema visual.
- El motor 3D y la simulación son imperativos; React solo gestiona parámetros y telemetría a 10 Hz.

## Documentación

- `PRODUCT.md` — verdad del producto y del montaje.
- `DESIGN.md` — sistema visual, tokens y reglas de composición.

## Créditos

Basado en el montaje original de Sistemas Digitales: 555 astable + 74LS90 (÷6) + 6 LED.
