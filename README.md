# Simulador AutoFantastico React

[https://github.com/Lz-27/Simulador_AutoFantastico_React/issues/3#issue-7016217814
](https://github.com/user-attachments/assets/47f37161-5972-4f09-86b1-880173e022b3)

Simulador 3D interactivo de un **NE555 astable** que alimenta un **CD4017BE en configuración ÷6** y seis LED. Incluye osciloscopio en vivo, telemetría, fuente de laboratorio CV/CC y perillas para experimentar con la constante RC.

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
- `pnpm test` — pruebas del modelo eléctrico y del diagnóstico.

## Qué incluye

- Protoboard 3D con cableado, integrados, resistencias con código de colores, diodos, capacitor, LED y fuente de laboratorio modelada con display de 7 segmentos, perillas y bornes.
- Simulación determinista: `t_alto = ln2·(R1+R2)·C`, `t_bajo = ln2·R2·C`; el CD4017 avanza con el flanco de subida y vuelve a Q0 en Q6.
- Siete perillas accesibles (arrastre, rueda, flechas y doble clic para reiniciar) para R1, R2, C, RL, Vcc, límite de corriente y velocidad.
- Fuente con modos CV/CC, protección por cortocircuito y averías latcheadas: LED quemado, resistencia abierta e integrado dañado.
- Avisos flotantes mientras ajustas y ventana modal cuando se lacha una avería (cortocircuito, sobretensión, LED quemado).
- Personalización del color de los seis LED, con su tensión directa real (rojo, ámbar, amarillo, verde, cian, azul, violeta y blanco).
- Doble clic sobre cualquier pieza del 3D abre su ficha con ilustración, función y lecturas en vivo.
- Osciloscopio con Vc, OUT, Q0, Q1 y Q2; telemetría, flujo de señal y salidas decodificadas.
- Temas claro y oscuro, vista cinematográfica y etiquetas 3D con anti-solape.
- Atajos: `Espacio` pausa, `R` reinicia, `P` enciende/apaga la fuente, `0` centra la vista, `L` etiquetas, `F` solo 3D, `T` tema, `O` órbita, `1/2/3` vistas.

## Arquitectura

- `src/components/` — UI React, controles y fichas de componentes.
- `src/lib/simulation.js` — modelo eléctrico, contador y averías.
- `src/lib/diagnostics.js` — traducción de la telemetría en avisos.
- `src/lib/scene/` — motor Three.js, geometría y texturas procedurales.
- `src/styles/` — tokens y sistema visual.
- `test/` — pruebas con `node --test`.
- El motor 3D y la simulación son imperativos; React solo gestiona parámetros y telemetría a 10 Hz.

## Documentación

- `PRODUCT.md` — verdad del producto y del montaje.
- `DESIGN.md` — sistema visual, tokens y reglas de composición.

## Créditos

Basado en el montaje original de Sistemas Digitales: 555 astable + CD4017 (÷6) + 6 LED.
