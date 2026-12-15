# Producto

**Pulso** — simulador 3D de un multivibrador astable NE555 alimentando un contador CD4017BE en configuración ÷6, con seis LEDs como salida visual y un osciloscopio en vivo.

## Verdad del producto

- Es una herramienta de laboratorio para estudiantes de Sistemas Digitales. El visitante viene a **entender y experimentar** cómo la constante RC del 555 define la frecuencia y cómo el CD4017 reparte los pulsos entre seis LEDs.
- El artefacto central es una **protoboard 3D real**, no una ilustración: cableado, integrados, resistencias con código de colores, diodos, LEDs y una fuente de laboratorio con displays, perillas y bornes. Se puede orbitar, acercar e inspeccionar.
- La simulación es determinista y sigue las ecuaciones del 555 astable: `t_alto = ln2·(R1+R2)·C`, `t_bajo = ln2·R2·C`. El CD4017 avanza en el flanco de subida y su patilla de reset vuelve a Q0 en Q6.
- La fuente resuelve su punto de trabajo (CV o CC con límite de corriente) y acumula estrés térmico hasta provocar averías: LED quemado, resistencia abierta, integrado dañado o corte por cortocircuito.
- El estado en vivo se lee por tres vías complementarias: **osciloscopio** (Vc, OUT, Q0, Q1, Q2), **telemetría numérica** (frecuencia, periodo, ciclo útil, corriente, estado del contador) y **los propios LEDs** de la protoboard.
- Siete perillas ajustan R1, R2, C, RL, Vcc, límite de corriente y velocidad de simulación. El usuario puede pausar, reiniciar, apagar la fuente, cambiar de vista y ocultar etiquetas.
- Los avisos aparecen como ventanas flotantes mientras ajustas y como ventana modal cuando una avería queda latcheada. El doble clic sobre una pieza abre su ficha didáctica con lecturas en vivo.
- Idioma: español. Unidades del SI con prefijos (kΩ, µF, Hz, mA).

## Audiencia y escena

Estudiantes de ingeniería de sistemas en un laboratorio o en su casa, con el portátil al lado del montaje físico. Esperan reconocer el circuito y poder experimentar sin miedo a quemar nada. El profesor lo proyecta en clase.

## Modo de superficie

**Operate.** El visitante completa una tarea: observar, ajustar y entender el circuito. La claridad y la familiaridad de los controles mandan; la expresión vive en tipografía, paleta, densidad y un gesto propio.

## Restricciones

- Mantener el modelado 3D, sus materiales y el dinamismo (rotación, zoom, LEDs, contador, osciloscopio).
- Dependencias locales y build de Vite; sin CDNs en tiempo de ejecución.
- Rendimiento estable a 60 fps; el estado de simulación no debe provocar re-renders de React por frame.
- Accesible por teclado y con movimiento reducido respetado.

## Fuera de alcance

- Editor de esquemáticos, exportación de netlist, nuevos circuitos. El alcance es este banco y su lectura.
