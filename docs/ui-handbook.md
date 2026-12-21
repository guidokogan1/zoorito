# Handbook de UI de Zoorito

Este archivo manda sobre cualquier pantalla. Si el código y una regla no coinciden, gana la regla.

Cada regla tiene tres partes:
- **Por qué:** el motivo, para poder discutirla.
- **Estado:**
  - **Guido**, si la dijo o la eligió él (va su cita);
  - **propuesta**, si es lectura mía y espera su sí.
- **Chequeo:** cómo se verifica sin depender de acordarse. Puede ser un script, una regla de `ds-check` o una captura.

Las reglas se suman de a una, preguntando. Si una regla nueva choca con una vieja, se pregunta cuál gana y se borra la otra.

## Vara

**R0. La vara es un juego de primera (Candy Crush, Royal Match), no una app.**
- **Por qué:** "llevar la ui de algo pobre y básico a algo nivel candy crush de calidad".
- **Estado:** Guido, 21/12.
- **Chequeo:** cada fase se muestra al lado de una captura de referencia.

**R1. Nada se siente hecho por IA ni trucho.**
- **Por qué:** "ojo con que no quede todo medio trucho".
- **Estado:** Guido, 21/12.
- **Chequeo:** detector de roturas en las capturas y ronda de críticos antes de mostrar.

## Sistema

**R2. Un solo sistema. Nada se pisa con una capa de encima: lo viejo se borra.**
- **Por qué:** "falta todo ser más un sistema". La v18 apiló `toy.css` sobre dos sistemas viejos y lo que no pisó quedó con la cara vieja (la X con cuadrado gris).
- **Estado:** Guido, 21/12. Pidió el sistema, y el mecanismo quedó confirmado con R13 ("Esperar a las fases").
- **Chequeo:** `ds-check` falla con `!important` y con selectores de la lista de borrados.

**R3. Toda pieza nace en la galería antes de entrar a una pantalla.**
- **Por qué:** sin galería, cada pantalla se arregla por su cuenta.
- **Estado:** Guido, 21/12. La confirmó: "Galería primero".
- **Chequeo:** un componente sin entrada en `ui-gallery` no pasa la revisión.

## Letra

**R4. Dos fuentes y siete tamaños: títulos 40/28/20/16 en Lilita One, texto 17/15/13 en Nunito.**
- **Fuentes:** Lilita One para títulos, números y botones; Nunito para el texto.
- **Por qué:** "muchas tipografías, muchos tamaños". Hoy hay 59 tamaños.
- **Estado:** Guido, 21/12. Eligió "Sí, esas dos y 7 tamaños".
- **Chequeo:** `ds-check` falla con un tamaño fuera de la escala.

**R5. Un texto que es una línea nunca se parte en dos.**
- **Qué se hace:** se corta con "…" o se achica el contenedor.
- **Por qué:** "Nivel 1 · Primer corral" en tres líneas con las estrellas encima.
- **Estado:** Guido, 21/12. La confirmó: "Nada se parte".
- **Chequeo:** el detector de roturas mide el alto de los elementos marcados como de una línea.

## Botones e íconos

**R6. Sólo ícono únicamente para lo universal; todo lo demás va con ícono y texto.**
- **Qué es lo universal:** pausa, velocidad, cerrar, ajustes, volver y deshacer.
- **Por qué:** "hay algunos botones que sí tienen que ser texto". Las pestañas del mapa sin texto no se entienden.
- **Estado:** Guido, 21/12. Eligió "Sólo los universales": pausa, velocidad, cerrar, ajustes, volver, deshacer y el "..." de Más. Todo lo demás lleva texto, incluidas las pestañas del mapa y la barra de construir.
- **Chequeo:** `ds-check` exige texto visible en todo botón fuera de esa lista.

**R7. Un solo botón cerrar: rojo, redondo, en la esquina de la ventana.**
- **Por qué:** hoy hay cuatro definiciones.
- **Estado:** Guido, 21/12, a través de R17 ("Cinta de color", con la X roja redonda en la esquina).
- **Chequeo:** una sola clase de cerrar en todo el CSS.

**R8. Nunca dos carteles a la vez. No se usan los carteles nativos del navegador.**
- **Por qué:** el cartel "Piso" y el nativo "Caballos, burros, ciervos" aparecían juntos.
- **Estado:** Guido, 21/12. La confirmó: "Sin carteles nativos".
- **Chequeo:** `ds-check` falla con `title=` en botones.

**R9. Todo lo tocable mide 44 px o más.**
- **Por qué:** es para jugar en el celular.
- **Estado:** Guido, 21/12. La confirmó: "Todo tocable ≥ 44 px".
- **Chequeo:** el detector de roturas.

## Material

**R10. Un solo material, de botón a ventana: contorno oscuro de 2 px, degradé corto vertical, brillo arriba y labio de 4 px abajo.**
- **Cómo se arma:**
  - El contorno va en el tono oscuro del mismo color.
  - El degradé va del tono claro arriba al color base abajo, siempre dentro del mismo color (nunca dos colores distintos).
  - Al tocar, la pieza baja 3 px y el labio se achica.
- **Por qué:** hoy conviven cuatro materiales ("UIs muy mezcladas entre sí"). Sin contorno, las piezas se pierden contra el fondo 3D: es lo que le pasó a la X gris.
- **Estado:** Guido, 21/12. Eligió "Contorno oscuro + labio" y "Degradé corto vertical".
- **Chequeo:** toda superficie usa los tokens de material (`--mat-*`). `ds-check` falla con un `linear-gradient` que mezcle dos colores distintos.

**R14. Cada color tiene un rol fijo.**

| Color | Rol |
|---|---|
| Verde | acción principal (Jugar, Seguir) |
| Azul | acción secundaria |
| Rojo | cerrar y peligro (Vender, Reiniciar) |
| Dorado | premios y estrellas |
| Crema | superficie de ventanas y paneles |
| Pizarra | neutro |

- **Por qué:** el color tiene que decir qué hace el botón antes de leerlo.
- **Estado:** Guido, 21/12. Eligió "Verde, azul, rojo, dorado".
- **Chequeo:** cada botón declara una variante (`primary`, `secondary`, `danger`, `reward`, `neutral`). No hay colores sueltos.

**R15. Los números van en Lilita One, con cifras de ancho fijo.**
- **Dónde:** plata, visitantes, metas y precios.
- **Por qué:** los números son protagonistas, y un contador no tiene que saltar de ancho cuando cambia.
- **Estado:** Guido, 21/12. Eligió "Lilita, cifras fijas".
- **Chequeo:** el token `--num` trae `font-variant-numeric: tabular-nums`. Se revisa en la galería.

**R16. Redondeado firme: 4 radios.**
- **Los radios:** 8 (chip), 14 (botón), 20 (tarjeta) y 28 (ventana). La forma de píldora queda sólo para chips y contadores.
- **Por qué:** con esos radios se ven como piezas sólidas de juguete. Las cápsulas altas de la v18 se veían blandas.
- **Estado:** Guido, 21/12. Eligió "Redondeado firme".
- **Chequeo:** `ds-check` falla con un radio fuera de los 4 tokens.

**R17. Las ventanas llevan el título en una cinta de color montada sobre el borde de arriba, y la X roja redonda en la esquina.**
- **Por qué:** es como lo resuelven Royal Match y Candy Crush. Una sola forma de encabezado reemplaza los cinco estilos de hoy.
- **Estado:** Guido, 21/12. Eligió "Cinta de color".
- **Chequeo:** toda ventana sale del componente Window. Una ventana armada a mano no pasa.

**R18. La barra de arriba de la partida son pocos paneles crema, cada uno con su nombre en una pestañita.**
- **Qué paneles:** Nivel y metas, Plata y Felicidad.
- **Por qué:** menos piezas y más grandes, como el kit de Mdweller. La fila de pastillas de la v18 se partía y empujaba todo.
- **Estado:** Guido, 21/12. Eligió "Pocos paneles con etiqueta".
- **Chequeo:** el detector de roturas sobre `play` a 390, sin textos partidos y sin botones de menos de 44.

## Pantallas

**R19. En la compu, la barra de construir es una fila abajo al centro, con botones de 64 px que llevan el ícono arriba y el nombre abajo.**
- **Por qué:** así cumple R6 (ícono más texto) sin cartel. Es como la barra de edificios de Township.
- **Estado:** Guido, 21/12. Eligió "Botón con texto abajo".
- **Chequeo:** el detector, sin botones de sólo ícono en `play` a 1440.

**R20. El catálogo es una tira horizontal de tarjetas que se desliza, encima de la barra de construir.**
- **Por qué:** se sigue viendo el zoo mientras se elige, como en Hay Day.
- **Estado:** Guido, 21/12. Eligió "Tira horizontal".
- **Chequeo:** en las capturas `cat-*`, el zoo sigue visible por encima de la tira.

**R21. En el celular, la barra de abajo de la partida tiene cuatro pestañas con ícono y texto: Construir, Animales, Zoo y Más.**
- **Construir:** más grande, al centro.
- **Más (los tres puntos):** junta Resumen, Avisos, Equipo y Ajustes.
- **Estado:** Guido, 21/12. Eligió "Construir, Animales, Zoo, Más".
- **Chequeo:** el detector sobre `play` a 390.

**R22. Ganar es el momento grande, y va de a pasos.**
1. Aparece la cinta "¡Nivel superado!".
2. Caen las 3 estrellas, de a una y con sonido.
3. La plata y los visitantes suben contando.
4. Recién ahí aparece "Seguir".

- **Duración:** unos 3 segundos. Tocar en cualquier lado lo saltea.
- **Por qué:** el festejo es la recompensa del nivel. Se guarda para este momento y no se gasta en el resto.
- **Estado:** Guido, 21/12. Eligió "Grande, de a pasos".
- **Chequeo:** una captura cuadro por cuadro del momento de ganar. Con "menos movimiento" activado, todo aparece de una.

## Mapa

**R11. En el mapa se entiende de un vistazo qué es cada cosa.**
- **Qué incluye:** dónde estoy, cuál es el próximo nivel, qué está bloqueado y por qué.
- **Por qué:** "en el mapa no es claro qué es cada cosa".
- **Estado:** Guido.
- **Chequeo:** una persona que no lo vio nunca dice qué hace cada pieza mirando la captura.

## Arte

**R12. El arte que no sale de CSS, SVG o nuestros sprites 3D viene de packs CC0.**
- **Por qué:** Claude no genera imágenes, y dibujar personajes en SVG a mano queda flojo.
- **Estado:** Guido, 21/12. Eligió "Buscar packs CC0".
- **Qué entra:** un pack entra sólo si combina con el 3D del juego.
- **Chequeo:**
  - captura del pack al lado del juego antes de usarlo;
  - la licencia se guarda junto a los archivos.

## Proceso

**R13. No hay parches visuales sueltos: todo arreglo de UI pasa por el componente de la galería.**
- **Por qué:** un parche es otra capa encima de capa, que es lo que rompió la v18.
- **Estado:** Guido, 21/12. Eligió "Esperar a las fases".
- **Chequeo:** el commit de un arreglo de UI toca un componente o un token, no una pantalla suelta.

## Decisiones ya tomadas antes del handbook

- Sin límite de movimientos ni vidas.
- Animales reales.
- Mapa estilo Candy Crush.
- Monetización sólo cosmética.
- Menú "Más" con tres puntos ("con 3 dots me alcanza").
- Dirección visual A, Juguete: "definitivamente A".
