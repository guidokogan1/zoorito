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
- **Fuentes:** Lilita One para títulos y botones; Nunito para el texto. Las cifras vivas van en Lilita Cifras (R15).
- **Los tokens viejos `--text-*` son alias de estos siete.** `--text-xs/s/m` son texto 13/15/17 y `--text-l/xl/display` son títulos 20/28/40. Una letra Lilita usa `--title-*`, nunca `--text-*`.
- **Texto grande** (Ajustes) cambia los tokens, no cada pantalla: títulos 40/30/23/19 y texto 20/18/15. Vive en `largeText`, al final de `ui/tokens.js`, y `tools/tokens.mjs` lo escribe en `:root.bigtext`.
- **Contorno de la letra:** `--text-halo` es relativo, 0,12 em, así pesa igual en 13 px y en 28.
- **Una sola palabra colgada:** las frases cortas llevan `text-wrap: balance`, y `joinFigures` (`ui/figures.js`) une cada número con su vecino.
- **Pendiente:** los tamaños en `em` de `ui/game.css`. Se pasan a la escala cuando se toca y se mira esa pantalla.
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
- **Estado:** Guido, 21/12. Eligió "Sólo los universales": pausa, velocidad, cerrar, ajustes, volver y deshacer. El "..." de Más se quitó el 29/12. Todo lo demás lleva texto, incluidas las pestañas del mapa y la barra de construir.
- **Chequeo:** `ds-check` exige texto visible en todo botón fuera de esa lista.

**R7. Un solo botón cerrar: rojo, redondo, en la esquina de la ventana.**
- **Por qué:** hoy hay cuatro definiciones.
- **Estado:** Guido, 21/12, a través de R17 ("Cinta de color", con la X roja redonda en la esquina).
- **Chequeo:** una sola clase de cerrar en todo el CSS.

**R8. Nunca dos carteles a la vez. No se usan los carteles nativos del navegador.**
- **Por qué:** el cartel "Piso" y el nativo "Caballos, burros, ciervos" aparecían juntos.
- **Estado:** Guido, 21/12. La confirmó: "Sin carteles nativos".
- **Chequeo:** `ds-check` falla con `title=` en botones.

**R8b. Abajo hay un solo panel a la vez.**
- **Qué se hace:** con la ficha del corral, el cajón Construir, el catálogo, una herramienta en la mano, Confirmar o Terreno abiertos, el aviso de la guía se esconde y su línea va adentro de ese panel (en la ficha, bajo el estado; en el cajón y en el catálogo, como título). Confirmar reemplaza al catálogo, no se monta encima. Foto y A pie también son un panel, con "Sacar foto" siempre en el mismo lugar.
- **Por qué:** 31/12, sobre el aviso encima de la barra del camino: "cuidado con este doble menú". Y sobre la barra de mover: "esto a nivel layout y ui es un desastre".
- **Un solo botón verde:** si el aviso trae el suyo, "Construir" pasa a crema.
- **Estado:** Guido, 31/12.

**R8c. Al cartel de estrella no lo tapa ningún otro cartel.**
- **Qué se hace:** `toast.show(..., { star: true })` dura al menos 2,6 s; lo demás espera.
- **Por qué:** la estrella de "2 caballos felices" salía tapada por "Ya tienes los 2 caballos" y nadie sabía por qué la había ganado.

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

**R27. Pasar el mouse nunca cambia el color de una pieza ni la mueve.**
- **Material de color** (botones, Construir, la velocidad, lo elegido en dorado): se aclara apenas, el mismo color un 6 % más claro.
- **Paneles que se tocan** (Nivel, Plata, Felicidad): el crema pasa a blanco.
- **Botones planos dentro de una barra** (las categorías, las pestañas): un fondo crema suave detrás, sin borde y sin salto.
- **Una pista de la guía** ("tocá Piso", "tocá 3×"): un anillo dorado que late en su lugar. Nada salta.
- **Por qué:** Guido, 21/12: al pasar el mouse, Construir quedaba blanco con el ícono blanco, y la pista sobre Piso saltaba y armaba "un bloque beige que también salta y queda feo, muy feo".
- **Chequeo:** las capturas de hover de cada pantalla; ningún `:hover` cambia `color` a otro rol ni usa `transform`.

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

**R15. Las cifras vivas (dinero, reloj, contadores) van en Lilita, con cifras de ancho fijo.**
- **Cómo:** Lilita One trae cifras de anchos distintos (el 1 mide 406 y el 0, 639) y el dinero bailaba al contar. `tools/figures-font.py` arma `LilitaCifras-400.woff2`: los diez dígitos de Lilita, todos de 580.
- **Formato:** sale de `ui/figures.js` y de ningún otro lado: "$3.450", "+$3/s", "0/8". Con la moneda dibujada al lado, sin "$".
- **Dónde:** plata, visitantes, metas y precios.
- **Por qué:** los números son protagonistas, y un contador no tiene que saltar de ancho cuando cambia.
- **Estado:** Guido, 21/12, eligió "Lilita, cifras fijas". Cumplido del todo desde el 29/12.
- **Chequeo:** el token `--num` y `font-variant-numeric: tabular-nums`; `tools/figures.test.mjs` cuida el formato.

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

**R21. En el celular, la barra de abajo de la partida tiene cuatro pestañas con ícono y texto: Construir, Animales, Zoo y Ajustes.**
- **Construir:** la primera, más ancha y en verde (Guido, 21/12: "Construir primera").
- **Regla:** Zoo junta todo lo del zoo y Ajustes (el engranaje) todo lo del juego. Ningún menú abre otro menú.
- **Estado:** Guido, 29/12: *"El menú zoo y el menú más como que no me cierran, es como random que está en cada uno"*. Reemplaza a "Construir, Animales, Zoo, Más" del 21/12.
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

**R23. El mapa del juego es la dirección B: una isla 3D por mundo.**
- **Cómo es:** cada isla tiene sus animales y corrales, y los niveles son paradas en el camino de la isla.
- **Lo que no ganaste:** es una maqueta blanca, y se pinta al ganar.
- **Por qué:** es la que nadie más tiene. "Y el B es hermoso" (lab del mapa, `taste/sets/level-map.md`).
- **Estado:** Guido, 21/12. Eligió "Llevar la B al juego".
- **Chequeo:** el reemplazo del mapa de camino con nodos es una pantalla entera, en la fase 4.5.

**R24. Un nivel bloqueado muestra su número y no su nombre. El nombre aparece al desbloquearlo.**
- **Por qué:** da curiosidad, y se van los nombres grises ilegibles sobre el verde.
- **Estado:** Guido, 21/12. Eligió "Número sí, nombre no".
- **Chequeo:** la captura `map` no tiene nombres en los niveles bloqueados.

**R25. El nivel que toca jugar lleva un pin redondo con el avatar del jugador.**
- **Por qué:** como en Candy Crush, el jugador se ve a sí mismo en el mapa.
- **Estado:** Guido, 21/12. Eligió "Pin con tu avatar".
- **Hecho (22/12):** el avatar es la cara de un animal del juego. Arranca en caballo y se cambia en Ajustes › Tu avatar; cada especie que el jugador conoce se suma, las que faltan se ven en silueta con el nivel que las trae.
- **Chequeo:** el pin está en la captura `map` en los tres tamaños.

**R26. En el mapa sólo el nivel actual muestra su nombre, en un cartel.**
- **Los demás:** número y estrellas. El nombre aparece al tocarlos.
- **Por qué:** un mapa limpio. Hoy los nombres de todos los niveles se parten y se pisan.
- **Estado:** Guido, 21/12. Eligió "Sólo el actual".
- **Chequeo:** la captura `map` tiene un solo cartel de nombre.

**R27. Nada aparece ni desaparece de golpe en el zoo: todo llega, se desliza o se va.**
- **Corral nuevo:** el piso sube y los postes brotan en onda desde donde empezó el dibujo. Dura lo mismo sea chico o enorme (unos 0,7 s).
- **Agrandar o mover:** el cerco y el portón se deslizan al lugar nuevo; no se arma otra vez.
- **Objetos, decoración y animales:** caen, se aplastan apenas y levantan un poco de polvo. Si son varios, entran de a uno, cada 0,09 s.
- **Borrar o deshacer:** se achica y se va en 0,2 s.
- **Cuándo no:** al abrir o reiniciar un nivel, y con "menos movimiento" activado, todo está en su lugar desde el principio.
- **Estado:** Guido, 25/12: *"no solo en objetos sino cómo se siente agregar un corral, la animación, el agregar varios"*.
- **Chequeo:** `tools/arrivals.test.mjs` y una tira cuadro por cuadro de corral, varios, agrandar, camino y deshacer.

## Decisiones ya tomadas antes del handbook

- Sin límite de movimientos ni vidas.
- Animales reales.
- Mapa estilo Candy Crush.
- Monetización sólo cosmética.
- Menú "Más" con tres puntos ("con 3 dots me alcanza"). Reemplazado el 29/12 por el engranaje de Ajustes.
- Dirección visual A, Juguete: "definitivamente A".

## Cómo se aplica (fase 1, 21/12)

- **Tokens** en `look-test/ui/tokens.js`: `title-xl/l/m/s` y `body-l/m/s` (R4), `r-chip/button/card/window/pill` (R16), `mat-outline/shine/lip/press` y `control-xl` (R10, R19), y los roles `primary/secondary/danger/reward/neutral/surface` con `-hi/-base/-lip/-line/-ink` (R14).
- **Base** en `look-test/ui/foundation.css`, en la capa `toy`: clases `zu-title-*`, `zu-body-*`, `zu-num` (R15), `zu-1line` (R5), `zu-mat` con `data-role` y `data-size="l"` (R10, R14), y `zu-card`.
- **Galería:** `system.html#material`, página "Material y tipo" en Fundamentos.
- **ds-check:** `foundation.css` es estricto (sin px sueltos, colores sueltos, `!important`, tamaños o radios fuera de escala, ni degradés de dos colores). El resto sigue en el trinquete, que ahora también cuenta `nativeTitles` (R8), `importants` y `mixedGradients` (R10).
- Los tokens viejos siguen vivos hasta la fase 3, cuando se borra lo legacy.

## Cómo se aplica (fase 2, parte A, 21/12)

- **Kit** en `look-test/ui/kit/`, un `.js` y un `.css` por componente. Cada función devuelve HTML como texto; `ui/kit/index.js` los exporta y `ui/kit/kit.css` los carga en la capa `toy`.
- **Button** (`role`: primary, secondary, danger, reward, neutral, surface, ghost; `size`: s 36 con área de toque de 44, m 44, l 56). Ícono más texto; no se parte (R5).
- **IconButton** sólo acepta pausa, seguir, cerrar, ajustes, volver, deshacer, más, anterior y siguiente; cualquier otro tira error (R6). **CloseButton** es la X roja redonda (R7).
- **ResourcePill**: 40 de alto, ícono de 44 montado, cifras de ancho fijo y ancho reservado por cantidad de cifras (R15).
- **Stars**: dorada o hueca con contorno, en tres tamaños. **Progress**: barra nativa con el texto al lado. **Tabs**: ícono más texto, la elegida se levanta, flechas del teclado con `wireTabs`.
- **Tooltip** propio (`installTooltip`): uno solo a la vez, con flecha, arriba o abajo sin tapar lo que señala, también con Tab (R8). Lee `data-tip`.
- **Galería:** grupo "Kit" en `system.html`. Tests en `tools/kit.test.mjs`.
- **ds-check:** los CSS del kit son estrictos como `foundation.css`; los JS del kit no pueden tener `title`, `style` en línea, `onclick` ni colores sueltos.
- El juego todavía no usa el kit: se cambia pantalla por pantalla en la fase 4.

## Cómo se aplica (fase 2, parte B, 21/12)

- **Window** (R17): cinta de color con el título (azul, verde, dorado, rojo o pizarra), X roja en la esquina, cuerpo crema y hasta dos botones grandes. `openWindow(html)` la abre con fondo, Escape, toque afuera y foco en el primer botón. En 560 px o menos es una hoja desde abajo, con agarrador y la cinta en tamaño 20.
- **ItemCard**: arte sobre fondo de color, nombre en una línea y precio con moneda. Estados: normal, elegida (anillo azul), bloqueada (crema apagado, candado y "Nivel N"), sin plata (precio rojo), nueva (cinta "Nuevo").
- **GoalRow**: ícono en baldosa, cuenta en Lilita y texto corto; cumplida suma el tilde verde. La cuenta no pasa del objetivo.
- **LevelNode** (R24, R26): hecho (azul con estrellas), actual (verde, más grande, con pin y nombre), bloqueado (sólo número), nivel complejo (rojo con corona) y portón (dorado con candado y las estrellas que pide). El pin lleva la cara del avatar del jugador (R25).
- **Toast**: crema con contorno, hasta dos líneas, de a uno y anunciado; `createToaster().show(texto)`.
- **Coach**: paso, frase y "Saltar guía", con flecha arriba o abajo que se mueve con `--coach-arrow`.
- **ds-check:** en `@media` sólo se acepta el breakpoint del sistema, 560 px.

## Cómo se aplica (fase 4.1, barra de arriba, 21/12)

- **Tres paneles** (R18): "Nivel N" con el nombre, las estrellas, la meta en curso y su avance; "Plata" con la caja y lo que entra por segundo (en rojo si se pierde); "Felicidad" con "3 de 4 felices" y una cara que pasa de verde a dorado a rojo. En modo libre la pestaña dice "Mi zoo" y no hay estrellas.
- **Visitantes y belleza salen de la barra.** Están en Resumen del zoo: en el celu es la pestaña Zoo de abajo; en la compu es una fila nueva en el menú.
- **Un engranaje** (`settings`, redondo, `#setB`) abre Ajustes. En el celu se esconde y ese lugar lo toma la pestaña Ajustes.
- **El reloj es un panel con pestaña "Día N"** y adentro la hora y las velocidades del kit (pausa, 1×, 3×). La elegida es dorada.
- **Orden en la compu** (Guido, 21/12): a la izquierda el menú, el nivel y el día; a la derecha plata y felicidad.
- **Versión chica, una sola fila** (Guido, 21/12: *"en mobile hay que armar una versión más mobile friendly"*): en el celu siempre, y en la compu cuando la barra completa no entra en una fila. Sin pestañas ni textos de apoyo: "Nivel 2 · 0/3" con la barra de avance, la plata, "3/4" con la cara, y un solo botón de velocidad que va pasando por 1×, 3× y pausa (Guido, 21/12; pausar es ocasional en un tycoon). Mide 55 de alto, antes 165.
- **Girar y foto son una columna chica y callada a la derecha** (Guido, 21/12: *"tienen demasiada jerarquía innecesaria"*): tres redondos crema de 36 a la vista y 44 al tacto, ícono gris, debajo de la barra (`--hud-bottom`). Se esconden en foto, con ventanas, con paneles abiertos y en el mapa. Se borró `.view-controls` y `.rots`.
- **La hora va de a cuarto de hora y con ancho fijo**, así el panel del día no cambia de tamaño.
- **En el mapa de niveles la barra no se muestra.**
- **Se borró la barra vieja:** `.bar`, `.res`, `.quest`, `.clk`, `.seg`, el `SpeedControl` de `components.js` y las páginas Recursos y Objetivo de la galería. Ahora hay una página "Barra de arriba" en Pantallas.
- **Pantallas en `ui/screen/`:** cada pantalla del juego se arma con el kit y pasa el mismo ds-check estricto que el kit.
- **Chequeo:** sin textos cortados a 1440, 822, 390 y 360, también con "Nivel 12 · 10/12" y $12.345; todo lo tocable mide 44; ningún dato necesita pasar el mouse. Capturas en `docs/ui-fase4/`.

## Cómo se aplica (fase 4.2, barra de construir, 21/12)

- **Una fila crema abajo al centro con botones de 64** (R19): ícono arriba y nombre abajo en todos, también Quitar y Zoo. No queda ningún botón de sólo ícono.
- **Un solo color para todas las categorías.** Antes cada una tenía el suyo (naranja, verde, celeste, rosa…), y eso choca con R14: el color dice qué hace el botón, no a qué categoría pertenece. Ahora los íconos van en tinta y el nombre los distingue.
- **La categoría abierta va en dorado**, igual que la velocidad elegida: dorado quiere decir "esto está prendido". La que pide la guía lleva un aro dorado que late sin moverse (R27).
- **Deshacer no ocupa lugar fijo.** Con una herramienta en la mano está en la pastilla de colocar. Sin herramienta, el aviso de lo último que se construyó o compró lo ofrece unos 6 segundos, en el celu y en la compu. (29/12)
- **Deshacer sólo toca lo construido.** La plata que entró después, el reloj, el personal y el precio de la entrada quedan como están (`look-test/undo-rules.js`). Aceptar una oferta de otro zoo vacía la lista: no se puede deshacer para atrás de un canje.
- **Entra entera de 761 a 1440 sin cortar nombres:** el aire entre botones se achica con el ancho de la pantalla (`clamp` sobre el relleno), nunca el texto.
- **Celu** (R21): la misma barra pasa a grilla de cuatro y se abre con la pestaña Construir. Abajo, cuatro pestañas con ícono y texto: Construir (verde, la más ancha, hundida cuando está abierta), Animales, Zoo y Ajustes. En la compu, Zoo es el último botón de la barra de construir (`#zooT`).
- **Orden de las pestañas:** Construir, Animales, Zoo, Ajustes, con Construir primera, más ancha y en verde (Guido, 21/12: "Construir primera").
- **Sin carteles en la barra:** con el nombre a la vista, el cartel viejo que aparecía al pasar el mouse sobre las categorías sobra y se borró (R8). Lo de "te devuelven la mitad" sigue en la ayuda de Quitar al elegirlo.
- **Se borró:** `.tb`, `.tool`, `.tcat`, `.sep` de la barra, `.mnav`, `Navigation` de `game.js` y la página "Barra inferior" de la galería. Ahora hay una página "Barra de construir" en Pantallas, con la versión de celu.
- **Chequeo:** sin nombres cortados a 761, 800, 900, 1024, 1440, 390 y 360; todo lo tocable mide 44 o más (64 en la compu, 56 en el celu). Capturas `construir-*` en `docs/ui-fase4/`.

## Cómo se aplica (fase 4.2b, catálogo, 21/12)

- **Una sola fila de tarjetas sobre la barra** (R20). Antes el panel de animales medía 486 de alto y tapaba medio zoo; ahora mide 247 y el mapa se sigue viendo. Corrales y piso, con pocas tarjetas, abren un panel más angosto; el resto llega hasta 920.
- **Tarjeta del kit para todo** (`ItemCard`): arte arriba en una caja crema, nombre en una línea, y abajo el precio. Lo que antes se cortaba se partió en dos renglones: "Comida" arriba y "Dos aguas" abajo, más chico. El puesto "Techo a dos aguas" pasó a llamarse "Dos aguas" para entrar en la tarjeta de 120 del celu.
- **El precio dice cómo se cobra:** "desde 160" en los corrales, "30 c/100 m²" en el piso, "c/u" en caminos. Sin plata, el precio y la moneda van en rojo.
- **Piso con arte de verdad:** la tarjeta muestra el piso entero con su textura (pasto, tierra, arena, olas, piedras), en vez de un cuadradito perdido en la caja.
- **Filtros como chips** (`Chip`): Todos en dorado, el resto crema, y "Me alcanza" con moneda. Nunca se cortan: si no entran al lado de la pista, bajan de renglón. En el celu van en su propio renglón y se deslizan. Con tres cosas o menos no hay filtros.
- **En el celu el panel de construir mide 230 px o menos** en una pantalla de 392x674, con la guía encima. Para eso la tarjeta va acostada: dibujo a la izquierda; nombre, dato y precio a la derecha. Lo mide `tools/mobile.cjs`; si algo nuevo no entra, se achica la tarjeta, no se sube el límite. (29/12)
- **La tira avisa que sigue:** la última tarjeta asoma y el borde que tiene más para ver se esfuma (`wireCatalogStrip` marca `data-edge`). La rueda del mouse la desliza de costado.
- **Vacío sin saltos:** si "Me alcanza" deja la tira vacía, el mensaje aparece centrado y el panel conserva el alto (235 contra 234).
- **Para un corral:** desde la hoja del corral, la cinta dice "Traer a este corral", cada toque suma uno y la tarjeta lleva un globito azul con cuántos hay.
- **Pistas por categoría:** corrales "dibujalo en el mapa", piso "arrastrá para pintar el corral", servicios "junto a un camino".
- **Se borró:** `Tile` de `game.js`, la página "Tarjeta de compra" de la galería y las reglas viejas `.cat`, `#sub`, `.tiles`, `.design-tile`, `.lockd`, `.soon`, `.dots` (unas 90 líneas de CSS). Ahora hay una página "Catálogo de construir" en Pantallas, con sin plata, vacío y celu.
- **Chequeo:** a 1440, 900, 761, 390 y en la galería, ningún filtro ni nombre cortado; cerrar rojo en la esquina sin pisar la cinta. Capturas `catalogo-*` en `docs/ui-fase4/`.

## Cómo se aplica (fase 4.3, ficha del corral y menú, 21/12)

- **La ficha cuenta, no construye.** Guido, 21/12: *"el modal de corral debería contarte la información de este corral"*. Antes medía 620 de alto, con indicadores, barras, porcentajes del piso, tres botones por especie, dos botones de agregar, Editar y Eliminar. Ahora mide entre 183 y 255, y en el celu entra sin scroll.
- **Arriba, el ánimo en palabras:** cara, "Están felices", "Les falta algo" o "Están enojados" en el color del ánimo y la plata por segundo.
- **Los animales como retratos** (`PenAnimals`): el sprite de cada especie en una caja crema, la cantidad arriba a la izquierda y su cara abajo a la derecha; el borde se pone naranja o rojo si están mal. La especie peor va primero. Sin "2/10" ni "enojada" escritos.
- **Una sola línea con lo que urge** (`PenIssue`) y, si tiene arreglo, su botón. En un corral mixto nombra a quién le pasa ("Jirafa: …"). Si está todo bien y falta el juguete, lo sugiere; si no, no hay línea.
- **Lo demás se fue a su lugar.** Mover y Trasladar viven en la ficha de la especie, que se abre al tocar el retrato y arriba dice cómo está en este corral y qué le falta para subir. El equipo se contrata en Resumen del zoo, ya no desde cada corral. Al pie hay una fila de íconos con nombre (`PenFooter`): Piso, Cuidado, Animales, Puerta si el nivel la permite, y Eliminar, última y en rojo. Guido, 24/12: *"toco en el corral, y no hay nada para hacer, tengo que tocar editar"*: por eso no hay lápiz ni modo de edición.
- **Menú contextual del kit** (`Menu`): panel crema, filas de 44, separadores entre grupos, precio con moneda y lo que devuelve plata con "+" en verde. Los textos ya no se cortan ("Poner co…").
- **Textos:** "Necesitan compañía de su especie: 1/2" pasó a "Les falta compañía. Traé 1 más de su especie".
- **Se borró:** los indicadores, las barras del piso, las filas de cuidado, los grupos con acciones y las reglas viejas `.sheet`, `.panel`, `.gauges`, `.grp`, `.terrbar`, `.legend`, `.counts`, `.quick`, `.ctx` (unas 220 líneas). La galería suma "Ficha del corral" en Pantallas, con felices, mixto, editando y celu.
- **Chequeo:** a 1440 y 390, cuatro corrales de la demo, el modo edición y la ficha de la especie abierta desde el retrato. Capturas `corral-*` en `docs/ui-fase4/`.


## Cómo se aplica (fase 4.3b, ficha de la especie, 21/12)

- **El título es el animal.** Guido, 21/12: *"está muy hecho con IA [...] tiene que ser mucho más visual, mucho más interesante. El mapa también [...] es horrible"*. El modal se llama "Jirafa", no "Guía de especie, jirafa". Abierta desde un corral, arriba dice cómo está en ese corral y qué le falta; abierta desde la guía, un botón fantasma vuelve a todas las especies.
- **Arriba, el animal en su ambiente:** el sprite grande sobre una sombra de piso, en una caja del color de su hábitat (lima para granja y bambú, verde para bosque y selva, arena para sabana y desierto, celeste para río). Al lado, el hábitat en una frase y tres datos con ícono: dónde vive, con quién, qué come.
- **El dato curioso es la pieza destacada:** "¿Sabías?" en `--text-warn`, la frase en la tipografía de títulos, en una tarjeta crema con borde.
- **Lo que pide y lo que no se mezcla** van en una línea cada uno: la carita con lo que quiere, y en rojo con quién no puede compartir corral.
- **Mapa del mundo de verdad:** costas de Natural Earth (dominio público), tomadas del paquete `world-atlas` 2.0.2 (licencia ISC, Mike Bostock), proyectadas con Natural Earth 1 y simplificadas a unos 15 KB en `content/world-land.js`. Cada polígono va al continente de su centro, así la Guayana Francesa es Sudamérica y no Europa. La tierra queda neutra; donde vive va una mancha aproximada del color de su hábitat (`content/ranges.js`), con un solo pin.
- **Cómo hacerlo feliz, en cinco escalones** (6 a 10), con lo que pide cada uno. Abierta desde un corral, los escalones logrados se tildan en verde y el próximo lleva un aro dorado: es la respuesta a "¿qué le falta?".
- **El espacio en tres paradas** (mínimo, cómodo, excepcional) en m², con la fuente al pie.
- **Se borró:** el mapa de cajas, `worldMap` y las filas de datos con etiqueta y valor. El laboratorio (`gen.html`) usa la misma ficha, con el nombre del animal como título.
- **Chequeo:** a 1440 y 390, desde un corral y desde la guía, león (dos continentes), caballo (granja) y el laboratorio. Capturas `especie-*` en `docs/ui-fase4/`. Tests en `tools/species-card.test.mjs`: las 22 especies tienen ficha completa, el mapa prende sólo sus zonas con un pin, y la escalera marca lo logrado según el puntaje.

## Cómo se aplica (fase 4.4, victoria con menos de tres estrellas, 21/12)

- **Por qué no llegabas a tres.** Guido, 21/12: *"¿por qué no me dejó llegar a las 3 estrellas?"*. El nivel se gana con dos y la ventana salía enseguida, sin decir cuál faltaba ni si todavía se podía. Hay dos casos: en 19 niveles la tercera es la del presupuesto, que sólo se da al final y, si te pasaste, ya no vuelve (lo gastado no baja); en los otros 11 la tercera es otra meta que sigue abierta.
- **Una caja dice cuál falta y qué hacer.** "Te falta una estrella" y, según el caso: "Juntá 500 de recaudación (vas 120 de 500). Seguí jugando y la sumás." o "El tope era 750 y gastaste 5.000. Esa estrella sale si reintentás gastando menos." Con la estrella vacía o la etiqueta de precio como ícono.
- **Los botones siguen al caso.** Si la estrella todavía sale, el principal es **Seguir jugando** y al lado **Siguiente nivel**. Si se perdió por presupuesto, **Reintentar** con texto (ya no un ícono solo) y **Siguiente nivel** como principal. Con las tres, el título pasa a "¡Las tres estrellas!" y reintentar vuelve a ser un ícono.
- **Si seguís y la conseguís, la ventana vuelve** con las tres estrellas. La ayuda de abajo dice "Por la tercera estrella, …" en vez de "Para ganar".
- **Chequeo:** a 1440 y 390, nivel 1 (presupuesto perdido), nivel 4 (estrella abierta) y tres estrellas. La prueba de humo arma las tres variantes en el navegador y compara título, caja y botones. Capturas `victoria-*` en `docs/ui-fase4/`.

## Cómo se aplica (fase 4.4, intro, metas y perder, 21/12)

- **Metas con el mismo lenguaje que la intro.** La ventana de Objetivos usaba estrellas negras, un tilde verde chico y "10/600" suelto; la intro, filas con ícono de color y número grande. Ahora las dos usan la misma fila (`goalRow` en `ui/game.js`): ícono, número grande, qué es, y la estrella. En Objetivos, la meta lograda lleva borde y estrella dorados; la pendiente, una barra de avance ("10 de 600"); la de presupuesto, una línea "Llevás gastado 120" y, si te pasaste, "Te pasaste: llevás 1.200" en rojo con el ícono apagado. Arriba, "Con 2 estrellas pasás · 1 de 3". Reiniciar va con texto.
- **El presupuesto tiene su número grande:** "900 · de gasto, como máximo", igual que las otras metas.
- **La intro muestra primero al animal nuevo del nivel.** En "Tu propio corral" salía un caballo adelante y el cerdo atrás.
- **Perder cuenta la cuenta.** "Gastabas $3 / Entraban $1 por segundo" en dos columnas, rojo y verde, y abajo un consejo en una caja crema. Botones: "Ver el mapa" y "Reintentar" con ícono, el mismo texto que en la victoria.
- **La ayuda de abajo ya no manda a un botón que no existe.** Decía "Tocá Reiniciar arriba" y en la compu no hay Reiniciar arriba. Ahora dice "Te quedaste sin plata." con un botón Reintentar ahí mismo.
- **Se borró:** las reglas `.gl` y `.gstars` y la función de resultados vieja. Las reglas nuevas van en `ui/toy.css`: en `game.css` (capa `legacy`) perdían contra las de la intro aunque fueran más específicas.
- **No se tocó:** el balance del día (sigue siendo un aviso de una línea) y las pistas (ya rehechas en la fase 2). La plata y los visitantes contando en la victoria se hicieron el 22/12.
- **Chequeo:** a 1440 y 390, nivel 5: intro, metas con una lograda, y derrota. La prueba de humo arma Objetivos y Perder en el navegador y compara filas y botones. Capturas `intro-*`, `metas-*` y `perder-*` en `docs/ui-fase4/`.

**Reintentar es una flecha que gira (21/12).** Guido: *"el botón de reintentar tiene que ser un real botón de reintentar, no un botón de volver atrás"*. El ícono `reini` era "volver al principio" (barra y triángulo). Ahora es `arrow-clockwise` de Phosphor (relleno, del paquete `@phosphor-icons/core` 2.1.1), y va siempre con texto: Reintentar en la victoria (también con tres estrellas), en la derrota y en la ayuda de abajo; Reiniciar en Objetivos y en el menú Más.

## Cómo se aplica (fase 4.5, mapa de islas, 21/12)

- **De la dirección B se tomó sólo la gráfica.** Guido, 21/12: *"no te bases en los textos ese de la granja y eso, sino como el mapita [...] No el menú, no el texto. Me gustó la gráfica."* La barra de arriba, las pestañas y el botón verde "Jugar nivel N" son los del juego; del lab sólo vienen la isla flotante, los corrales redondos y la maqueta blanca.
- **Una isla 3D por mundo, con las piezas del juego.** `look-test/map-islands.js` arma seis islas con el mismo renderer del juego (que no dibuja la partida mientras el mapa está abierto). Pasto arriba, tierra y una roca abajo. Cada nivel es un corral redondo con cerca de madera y el animal nuevo de ese nivel, cargado igual que en la partida (los modelos GLTF con su animación de reposo, los procedurales con el mismo generador). Árboles, arbustos, flores, bancos y piedras salen de `habitat.props`, distintos por mundo; el cielo y el pasto cambian de color con el mundo.
- **Maqueta y pintura (R23).** Un corral sin ganar es crema, con cerca y animal de arcilla blanca; al ganarlo se pinta. La primera vez que volvés al mapa después de ganar, el mapa abre en ese mundo, el corral salta y se pinta, y queda elegido el nivel siguiente. Un mundo cerrado es entero de arcilla. Con movimiento reducido, se pinta sin saltar.
- **La isla es ovalada, más larga hacia el fondo.** Redonda, en el teléfono los cinco corrales medían 77 px y los carteles se pisaban. Ovalada y con los corrales en zigzag, la cámara baja de la compu la ve casi redonda y la cámara alta del teléfono la ve alta, y usa el espacio que antes quedaba vacío.
- **Cada nivel lleva su cartel en el frente de la cerca, no encima del animal.** Es el LevelNode de la galería, en 40 px (54 el actual; en el teléfono no baja de 44, que es el mínimo para tocar). Bloqueado: sólo el número (R24). Portón: candado y las estrellas que pide. El actual lleva el pin (R25, todavía con la huella hasta que haya avatar) y un anillo naranja en el corral.
- **El nombre va en un solo cartel a la vez (R26, ajustada).** Al abrir, en el actual. Si tocás otro nivel, el nombre pasa a ese, y el botón dice "Jugar nivel N" de ese nivel. Tocar uno cerrado explica qué lo abre.
- **Cambiar de mundo:** flechas a los lados del cartel "Mundo 2 · El zoo · ★ 1 / 15", o deslizar de costado. La cámara viaja a la otra isla.
- **Costo:** se dibuja sólo la isla en pantalla (85 piezas visibles en vez de 1.060) y sólo se animan sus animales. Cada cerca y cada camino es una sola pieza.
- **Se borró:** la ruta SVG, las bandas por mundo, el `LevelNode` viejo de `ui/game.js` y sus reglas en `game.css` y `map.css`.
- **Chequeo:** a 1440 y 390, mundos 1 y 2, los seis mundos ganados y un corral pintándose. La prueba de humo abre el mapa en el teléfono, compara los carteles del mundo 1, elige otro nivel, pasa al mundo 2 (tres bloqueados y un portón), juega desde el mapa y comprueba que el juego vuelve a dibujarse. Capturas `mapa-*` en `docs/ui-fase4/`.

## Cómo se aplica (fase 4.6, tienda, equipo, ajustes y especies, 21/12)

- **Las cuatro ventanas se arman con piezas del kit.** Pestañas con `Tabs`, artículos con `ItemCard`, la ventana con el diálogo de siempre. Ninguna tiene botones, chips ni tarjetas propias; se borraron `.shopg`, `.hatrow`, `.sw2`, `.tixc`, `.guide-grid` y `.guide-entry`.
- **ItemCard sumó cinco opciones, todas chicas.** `currency: "ticket"` cambia la moneda por el ticket. `note` reemplaza el precio por una línea ("En uso", "Es tuyo", "2 en tu zoo"). Sin precio y sin nota, la tarjeta no tiene pie. `wide` ocupa toda la fila (el paquete). `clay` pinta el dibujo como silueta de arcilla blanca y no le pone candado encima.
- **La tienda cambió el 30/12.** Lo que sigue es historia; hoy vale "La tienda es un lugar del juego", más abajo.
- **Tienda: elegir y después comprar.** Tocar una tarjeta la marca y abajo aparece qué es, con el texto entero (antes se cortaba a la derecha). El único botón de abajo dice qué pasa: "Comprar por 20", "Usar" o "Ver el paquete"; si ya lo estás usando, no hay botón. Si no alcanzan los tickets, el botón queda apagado y la línea roja dice cuántos faltan y de dónde salen. Los tickets que tenés van arriba, al lado del título; el aviso de que todo es decorativo es una sola línea bajo las pestañas. Los dibujos de cercos y puestos llenan la parte de arriba de la tarjeta.
- **Equipo: el mismo nombre en el menú y en la ventana.** Cada fila tiene el ícono de su tarea (cuidar, escoba), qué hace en una línea y el contador. Abajo, separado por una línea punteada, lo que cobra cada persona y el total por segundo, en rojo cuando hay alguien contratado.
- **Ajustes: lo que importa a la vista.** Sonido, Texto grande y Mi zoo. Laboratorio sólo con `?dev`. Los créditos van plegados en una fila "Créditos" que se abre.
- **Especies: el título es el de la pestaña.** "Especies", con Todas / En tu zoo. Se fue el "EXPLORAR" repetido: una especie que tenés dice "2 en tu zoo", una que conocés sólo su nombre. Las que todavía no llegaron son una silueta de arcilla blanca, "¿Quién será?" y "Nivel N" (en modo libre, la fama que piden). Primero las que conocés, después las que faltan en el orden en que llegan. Una especie conocida es la de cualquier nivel que ya abriste o que tenés en el zoo.
- **Chequeo:** a 1440 y 390, las tres pestañas de la tienda, compra con y sin tickets, equipo vacío, ajustes con y sin `?dev`, especies en las dos pestañas y la ficha. La prueba de humo compra un cerco con tickets, revisa que no se corte ningún texto, que equipo tenga sus dos filas y el resumen, que los créditos estén plegados y que especies tenga siluetas sin "Explorar". Capturas en `docs/ui-fase4/{tienda,tienda-paquete,equipo,ajustes,especies}-1440.png` y `{tienda,equipo,ajustes,especies,especies-zoo}-390.png`.

## La tienda es un lugar del juego (30/12)

- **Arriba, el puesto en 3D.** `shop-stage.js` dibuja con el mismo motor del zoo: mostrador, vendedor y una plataforma con el modelo real de lo elegido, que se gira con el dedo. `shop-stand.js` arma el puesto y `shop-display.js` decide qué se muestra para cada cosa. Mientras está abierta, el lienzo del juego vive ahí; al cerrar vuelve a su lugar.
- **Abajo, los estantes.** Siete categorías, cosas apoyadas sin tarjetas y el precio colgado del estante. La etiqueta también dice si es tuyo, si está en uso o si es la oferta del día. El nombre y el único botón van en la caja.
- **La lógica no toca pantallas.** `wardrobe.js` arma cada estante (`shelf`), la oferta (`dealOf`) y qué se tiene; `storefront.js` conecta eso con el escenario y la compra.
- **Sumar algo:** un paquete en `content/packs.js`, un gorro en `content/hats.js`, una estatua en `content/statues.js` o algo que vuela en `content/flyers.js`, y después `node tools/shop-sprites.cjs <base>` para las fotos del estante.

## Cómo se aplica (fase 5, movimiento y respuesta, 22/12)

- **Todo el movimiento nuevo está en el kit.** `ui/kit/motion.js` tiene el contador (`createCounter`), la moneda que vuela (`flyTo`) y el salto chico al llegar (`bump`); `ui/kit/sound.js` dice qué sonido lleva cada botón (`soundKindOf`). Las cuentas puras (`countValue`, `arcPoint`, `coinsFor`) tienen test.
- **Ventanas: 220 ms.** En la compu entran de 0,9 a 1 con rebote. En el teléfono son hojas, así que suben desde abajo sin rebote, también en 220 ms. Token nuevo: `--motion-pop`.
- **Botones que se aplastan.** Al apretar, botones, tarjetas y carteles del mapa se achatan un poco (96 % de ancho, 102 % de alto) además de bajar. Se deforman alrededor de su centro: la prueba de humo que pide que un botón apretado no se corra ahora compara el centro, no el borde.
- **La plata cuenta.** Un cambio de 20 o más sube o baja contando en 600 ms, en verde o en rojo mientras dura; lo que entra por segundo se sigue pintando directo. Cuando entra plata de golpe (una donación, una venta, Papá Noel, el inspector), vuelan monedas desde donde tocaste hasta la plata, entre 1 y 6 según cuánto ganaste, y la plata salta cuando llegan. Lo que entra por segundo no larga monedas: el juego lo lleva aparte (`moneyFlow`) y sólo cuenta lo que sobra.
- **Estrellas del mapa.** Al volver al mapa después de ganar, el total de estrellas sube contando desde el que viste la última vez.
- **El candado se rompe.** El mapa ya no tiene camino que pintar (son islas), así que un nivel que se abre desde tu última visita muestra su candado encima del número: tiembla, crece, se cae y se desvanece, con un sonido de dos notas, y el número salta. Si el nivel está en otra isla, pasa cuando la mirás. El corral sigue pintándose como en la fase 4.5.
- **Cada tipo de botón suena distinto.** Principal: dos notas que suben. Peligro: una nota grave. Cerrar: dos notas que bajan. Pestaña: un tic corto. Interruptor y tarjeta: el suyo. El resto, el clic de siempre. Un solo escuchador en la página elige el sonido por el botón; el `sClick` viejo se calla si ya sonó uno en ese toque, para que no suenen dos.
- **Menos movimiento.** Sin monedas que vuelan, sin conteo (el número cambia directo), sin aplastado, sin entrada de ventanas (tampoco la hoja del teléfono) y el candado desaparece sin animarse.
- **Chequeo:** tests de las cuentas, del contador (con y sin menos movimiento) y de los sonidos. La prueba de humo suma plata de golpe y pide monedas, conteo y que se borren al llegar; suma poca y pide que no vuelen; y pide 220 ms en la ventana. A mano: el candado cuadro a cuadro, las monedas en la compu y en el teléfono, las estrellas contando de 7 a 10 y el modo menos movimiento. Capturas en `docs/ui-fase5/`.

## Cómo se aplica (fase 6, control de calidad automático, 22/12)

- **Un comando revisa todo el juego.** `node tools/qa.cjs <url>` abre las 37 pantallas de la demo (`ui/screens.js`, ahora también Equipo y Especies) en 390, 768 y 1440: 111 estados. Con `--shots=<carpeta>` guarda cada captura y un `report.json`; con `--screen=` y `--sizes=` corre una parte.
- **Qué busca, en cada estado:**
  - botones de menos de 44 px en pantallas táctiles y de menos de 32 con mouse; cuenta el área de toque extra (`::before`), no sólo el dibujo;
  - botones que se salen de la pantalla, salvo los que viven dentro de algo que se desplaza;
  - botones que se pisan más de un 15 %;
  - texto cortado, de costado o de abajo (incluye los puntos suspensivos);
  - texto partido en lo que tiene que ir en una línea: botones, pestañas, chips, títulos de ventana, `.zu-1line`;
  - texto apretado: cualquier texto de dos palabras o más que queda con una palabra por línea;
  - contraste: 4,5 a 1 para texto común y 3 a 1 para texto grande, contra el peor color del degradé de atrás. Cuenta el contorno del texto (`-webkit-text-stroke`) cuando lo hay. No mide texto sobre una imagen ni sobre el 3D: eso queda para la ronda de críticos.
- **Falla sólo con lo nuevo.** Las excepciones aceptadas viven en `tools/qa-accept.json`, cada una con su porqué. Hoy queda una, del mundo 3D: los carteles de lotes que quedan fuera de cuadro. Si una excepción deja de hacer falta, el comando falla hasta que se borra.
- **Lo que encontró y se arregló:**
  - **Texto blanco sobre verde, rojo y gris.** El blanco sobre esos rellenos daba 1,7 a 3,8. Ahora todo texto blanco sobre un material lleva un contorno del color de su borde (token nuevo `--text-halo`, 0,12 em, que se ve 1,5 afuera): botones principales y de peligro, pestañas de panel, la pestaña Construir, los nodos del mapa, el cartel del nivel en la intro y los globos de avisos (estos con 2 px).
  - **Colores de texto nuevos.** Para palabras en color hay cuatro tokens que pasan sobre la crema más oscura: `--text-good`, `--text-warn`, `--text-bad` y `--text-reward`. Los usan el ánimo del corral, lo que entra por segundo, la plata mientras cuenta, lo que gastabas y entraba al perder, el subtítulo naranja de las ventanas y el menú del corral.
  - **El gris de texto secundario** (`--toy-ink-3`) bajó de `#6a7880` a `#5f6d75`: daba 3,9 sobre la crema de las fichas y ahora da 4,6.
  - **Nodos bloqueados del mapa:** fondo más claro y número en `--toy-ink-2`.
  - **Contadores rojos** (avisos del menú, entradas del mapa): rojo más profundo o contorno.
  - **La X del catálogo** se salía 2 px del borde en el teléfono. Ahora sobresale 4 px de la hoja en vez de 12, y la fila de filtros deja lugar para la X en vez de pasar por debajo.
  - **El logo del mapa** era blanco sobre verde claro. Ahora lleva el contorno pizarra de los botones del mapa. Lo encontró la ronda de críticos, no el detector, porque el fondo es una imagen.
  - **Filas del menú** ("Resumen del zoo", "Animales felices"): el nombre quedaba en tres líneas para dejarle lugar a la descripción. Ahora el nombre no se parte y la descripción se acomoda en el espacio que queda.
  - **Nombres largos en las tarjetas** ("Muñeco de nieve", "Árbol de Navidad") se cortaban con puntos suspensivos. Ahora usan hasta dos líneas balanceadas, y el precio queda abajo de todo, a la misma altura en toda la fila.
- **ds-check más duro.** El kit y las pantallas ya no pueden pintar texto con un color de relleno (`--primary-base`, `--toy-orange-ink`, `--reward-lip` y familia): lo marca como estricto y nombra los cuatro tokens de texto. Los íconos (`> svg`) quedan afuera. En el resto del juego se cuentan (53) y no pueden subir. La línea de base se bajó a los valores de hoy, así que botones sueltos, tamaños de letra, px y estilos en línea tampoco pueden volver a subir.
- **Las seis pruebas viejas del navegador corren otra vez:** pantallas, guía, sistema, teléfono, bienestar y conductas. Las había roto el rearmado de la interfaz. Arreglándolas aparecieron fallas reales: la carta de la demo abría un nivel sin eventos, en la guía la derrota decía "undefined", el medidor estaba vacío y el nodo se rompía, y en el teléfono el botón de deshacer del catálogo ocupaba una fila entera.
- **Ronda de críticos.** Revisé a ojo las 99 capturas en hojas de contacto, mirando composición, textos y patrones. Sólo agregó dos arreglos, el logo y las filas del menú; el resto se ve parejo en los tres tamaños. Capturas de muestra en `docs/ui-fase6/`.
- **Las burbujas de ánimo ya no se tapan.** Cada cuadro, después de ubicarlas sobre su animal, `spread` (`ui/kit/spread.js`, con test) separa las que se pisan. Las corre por el camino más corto: de costado si están casi a la misma altura, para arriba o para abajo si están casi en la misma columna. Al borde de la pantalla, si de costado se saldría, va para arriba o para abajo. La primera de cada par queda quieta y el orden es siempre el mismo, así que no se pelean. Si al mover la cámara una cambia de lado, se desliza en vez de saltar (directo con "menos movimiento"). Las burbujas apagadas no cuentan. Antes y después en `docs/ui-fase6/burbujas*.jpg`.

## Todo en una línea (31/12)

Guido: "las alineaciones están un poco raras en todo el juego […] botones que quizás hay 2 arriba y 1 abajo […] como que no hay un ojo humano mirando".

- **Un borde por ventana, dos si hay columna de íconos.** Título, texto, foto y botón empiezan en el mismo margen. Con íconos, todos los nombres empiezan en la misma segunda línea: en Ajustes, 68 desde el borde de la ventana; en la ficha de especie, 42.
- **Una caja del color del fondo no es una caja.** Le corre el texto y le agrega aire que nadie entiende. O se ve, o no lleva relleno.
- **Nada de dos arriba y uno abajo.** Los botones de una barra van en una fila. Si no entran, conserva su texto el principal y los demás pasan a ícono con `aria-label` y `data-tip`. Los estantes de "Tu zoo" se reparten para que no quede uno solo.
- **Dos botones al pie miden lo mismo**, en teléfono y en compu, y su base queda a la misma altura.
- **En una fila de tarjetas, el nombre va arriba y el precio abajo**, aunque una tenga más renglones que otra.
- **La X** comparte centro con el título y margen derecho con el contenido.
- **Volver** es siempre el botón redondo con flecha.
- **Una ventana elige:** todo a la izquierda, o todo centrado (cartas y victoria).

La regla corre sola: `tools/qa.cjs` mide `borde corrido`, `hueco`, `fila coja` e `ícono y texto desnivelados` en cada ventana. No dibuja el parque, así que las 37 pantallas de teléfono tardan medio minuto repartidas en cuatro grupos; `--scene` lo dibuja. Lo que la regla no ve lo mira [Ojo Humano](../tools/critics/ojo-humano.md) antes de publicar cualquier cambio en `ui/`.

## Cómo se aplica (cierre del megaplan, 22/12)

- **Avatar (R25).** 22 caras recortadas de los retratos de cada especie (`look-test/avatars/`, 96 px). `LevelNode` recibe `avatarSrc`; Ajustes tiene la fila "Tu avatar" con un `Button` de superficie que abre `AvatarPicker`, una grilla de `ItemCard`.
- **Tooltip único.** Se borró el `#tip` viejo. Todo pasa por `installTooltip` del kit: `data-tip` es el título, `data-tip-detail` la línea de abajo y `data-tip-key` el atajo de teclado. Los botones que son sólo ícono toman su `aria-label` solos. Plata, Felicidad y Metas explican su número; las caritas de ánimo dicen qué les falta.
- **Balance del día.** El toast del kit tiene tono (bien, aviso, mal), ícono y título: "Terminó el día 3" y abajo cuánto entró, cuánto se gastó y cómo están los animales.
- **Botón cerrar (R7) en todos los diálogos.** Los 19 diálogos viejos usaban el ícono "x-square" de Phosphor, una X adentro de un cuadrado, sobre un botón blanco. Ahora `Dialog` usa `CloseButton`: rojo, redondo y en la esquina, igual que `Window`; en el teléfono va adentro de la hoja. Las claves `x` y `close` de `phosphor.js` son la X bold simple.
- **Switch.** El riel mide 32, va centrado en un área de toque de 44 y la perilla blanca tiene labio. Apagado es crema con contorno; prendido, el verde de los botones principales.
- **Una sola librería de íconos.** Toda la interfaz sale de Phosphor (relleno, y bold en los glifos del kit: x, más y tilde). Los animales usan su retrato en todas partes, no un dibujo. Lo que no es ícono queda aparte a propósito: las caritas de ánimo, las ilustraciones de las tarjetas, las muestras de piso y de camino, y el gráfico de la caja.
- **Muestras de camino.** Los caminos del catálogo se ven como el material (arena, piedra, ladrillo, madera) sobre pasto, con el color del camino en el juego.
- **Fila principal de la ficha del corral.** "Llenar de pasto" había perdido el verde: la regla base de la fila pisaba el material. La base ahora sólo aplica a las filas que no son material.
- **Día y noche.** `look-test/sky.js` mezcla las luces que ya existían (día, atardecer, noche) según la hora del zoo: madrugada de 5 a 7, mañana, mediodía, tarde, atardecer de 18 a 20:30 y noche. La noche llega como mucho al 70% para que se pueda seguir jugando, los faroles se prenden solos y el reloj lleva el ícono de la fase (sol, amanecer o luna) con la fase en el cartel. Calor cambia el día por su luz; lluvia, apagón y el modo foto siguen mandando. Tests en `tools/sky.test.mjs`.
- **Metas que dicen todo lo que piden.** La del ciervo en el nivel 6 decía "300 m²", pero el ciervo, que es asustadizo, pide antes piso de pasto y un arbusto; sin eso la estrella no llegaba nunca. Ahora dice "pasto, un arbusto y 300 m²", y la del panda suma el pasto. `levels-economy.test.mjs` cobra el piso y el arbusto en los corrales cómodos, exige que el corral tenga lugar para cada objeto y falla si una meta de "cómodo" no nombra su piso o su planta.
- **Encabezado del mapa sin doble "volver" (22/12).** Guido: *"este menu es raro no? doble back, el arrow ese es feo de por si"*. Arriba había una flecha para volver al juego y, justo abajo, la flecha de mundo anterior, iguales; el cartel del mundo era una pastilla negra con "Mundo 1La granja" pegado.
  - **Se sacó la flecha de arriba.** La vuelta a la partida la hace el botón verde: si el nivel elegido es el que estás jugando (ya gastaste algo, no ganaste ni perdiste), dice "Seguir nivel N" y vuelve al instante; al abrir el mapa en medio de un nivel, queda elegido ese nivel en su isla. "Mi zoo" sigue en las pestañas.
  - **Cartel del mundo:** placa crema con el material de siempre, "Mundo 1" chico arriba de "La granja" y las estrellas del mundo en su propia pastilla (estrella dorada, número en Lilita).
  - **Flechas de mundo:** `IconButton` del kit en crema, con los triángulos de Phosphor (`caretIzq` y `caret`). R6 suma "anterior" y "siguiente" a los íconos que van sin texto: es paginado, se entiende solo. En el primer y el último mundo la flecha que no lleva a ningún lado se oculta en vez de quedar gris, y el cartel sigue centrado.
  - **Ajustes** usa el `IconButton` del kit; se fue el botón con degradé.

## Cómo se aplica (victoria que cuenta, 22/12)

- **Debajo de las estrellas, dos números que suben contando:** "Recaudaste $300 en este nivel" (moneda dorada) y "Récord de gente: 11 a la vez en el zoo" (ícono de gente). Arrancan en cero cuando la última estrella termina de caer, cuentan en 1,1 s y saltan al llegar. Mientras cuentan van en verde.
- **Por qué "récord a la vez" y no "visitantes":** el juego no cuenta gente que entra, sólo cuánta hay al mismo tiempo. Inventar un total de visitas sería un número falso. El récord (`S.peak`) se guarda en la partida y es lo más alto que llegó en el nivel.
- **Los tiempos salen de las estrellas:** `win-stars.js` exporta `FIRST_DELAY`, `STEP_DELAY` y `POP_SECONDS`, así la cuenta no se adelanta si cambia la animación. `createCounter` suma la opción `duration`.
- **Menos movimiento:** el número aparece directo, sin cuenta ni salto.
- **Chequeo:** test del contador con duración; la prueba de humo pide los dos números en la victoria con tres estrellas. A mano: la secuencia $0 → $121 → $194 → $249 → $284 → $300 en el teléfono.
- **Más color en la victoria (22/12).** Guido: *"las estrellas de arriba [...] le falta un poquito más de color [...] muy medio apagadas"* y las de la lista *"no deberían estar como con la estética del producto?"*. Las estrellas 3D eran 60% metal y reflejaban el fondo verde del estudio, así que el dorado se veía marrón. Ahora usan `toy-gold` con 20% de metal y brillo propio del mismo dorado: amarillo vivo con canto naranja, como en Royal Match o Candy Crush (se probaron tres variantes; las otras dos tiraban a ocre o a mostaza). En la lista de metas, lo cumplido lleva la estrella en `--reward-base` con labio dorado, y lo que falta, la estrella hueca en tinta 3 con el texto apagado. Los objetivos sin jugar siguen como antes.


## Prueba grabada de Guido (22/12): lo que se arregló

- **"Ya gané sin hacer nada" y el mapa que volvía al nivel 1.** La partida guardada del nivel 1 estaba ganada, pero el progreso (`prog`) no tenía las estrellas, así que el juego arrancaba con la intro y caía en un nivel terminado. Ahora, al abrir, `healProg` copia al progreso las estrellas de toda partida guardada que esté ganada. Jugar desde el mapa un nivel ya ganado lo arranca de cero.
- **Cómo seguir después de ganar.** El cartel de abajo, con el nivel ganado, trae el botón "Ir al nivel N" (o "Ver el mapa" si el siguiente está cerrado). Antes decía "Abrí el Mapa de niveles" sin decir dónde. Y "Mapa de niveles" va primero en Más, con el ícono de mapa.
- **La carita del corral.** Ahora flota sobre el centro del corral y no sobre un animal que camina, aparece al pasar por cualquier animal del corral y no se esconde cuando el mouse va hacia ella, así que se puede tocar. El globito de texto la sigue si se mueve.
- **Intro.** "150 m²" va con espacio que no corta. El cielo de la primera hoja tiene las esquinas redondeadas de la hoja, y en el teléfono la hoja llega al borde de abajo sin esquinas. El texto de la etiqueta "Nivel 1" quedó centrado. Los puntitos van centrados arriba y el botón ocupa el ancho; en el segundo paso la flecha de volver queda a la izquierda.
- **Avisos vacío.** En lugar del cartel verde con un tilde, una pantalla vacía con una carita, "Todo tranquilo" y qué va a aparecer ahí, con alto mínimo.

## La superficie se cuenta en cuadraditos (22/12)

Guido: *"¿Qué es 150 metros cuadrados? ¿No debería decir bloques tipo cuadraditos quizás?"*. Eligió "Usar cuadraditos".

- **Un cuadradito es una baldosa del piso, 6 × 6 m (36 m²).** Los requisitos siguen calculándose en m² reales (las leyes alemanas de `animal-catalog.js`) y se muestran redondeados para arriba: 150 m² para dos caballos son 5 cuadraditos. Lo que tiene un corral siempre es exacto: 3 × 3 son 9.
- **`STR.area.m2(n)`** convierte a cuadraditos. **`STR.area.tiles(n)`** escribe una cantidad que ya está en baldosas. **`STR.area.realM2(n)`** queda sólo para citar la fuente real en la ficha de la especie ("En zoológicos reales piden 150 m². En Zoorito alcanza con la mitad: 3 cuadraditos").
- **Los textos de los 30 niveles** pasaron a cuadraditos, también los números sueltos ("tienen 4 cuadraditos y necesitan 7"). El avance de las metas de espacio va en cuadraditos enteros ("6/7 cuadraditos"), el piso se cobra por cuadradito y el máximo de un corral es de 66.
- **Los cuadraditos se ven.** Las baldosas de adentro de los corrales alternan un tono un 3,5% más oscuro, como un damero suave, así que se pueden contar.
- **"Para ganar" ya no arranca con una coma.** Una meta con título ("Ciervos cómodos: pasto, un arbusto y 9 cuadraditos") pone el título grande y el resto abajo; "Belleza 30" se lee "30 de belleza" y "Todos felices 5 h seguidas" se lee "5 h seguidas con todos felices". Las metas sin número quedan como una sola línea.

## Construir, avisos y pistas (22/12, segundo playtest)

- **Construir con botones flotantes.** Con una herramienta elegida, abajo queda una pastilla con ícono, nombre, precio y una pista corta, y a su derecha botones redondos: deshacer, elegir otro (la grilla) y el ✓ grande para terminar. Mover y reubicar usan la X en lugar del ✓.
- **Corrales.** Al tocar Corrales queda elegido el Clásico, y después de dibujar uno se sigue en modo corral para dibujar otro hasta tocar ✓.
- **Editar un corral** es tocarlo: en la compu y en el celu aparecen las flechas de los lados (agrandar y achicar) y el ícono del centro (mover), junto con la ficha.
- **Checks y cruces** son trazos redondeados, nunca un cuadrado con tilde: un tilde en un cuadrado se lee como checkbox.
- **Avisos tiene su campana** arriba de los controles de vista, con el número encima.
- **Filas de avisos sin borde de color a la izquierda.** Llevan la foto del animal con su carita, el nombre, el motivo en chico y un botón chico "Ver". Se separan con una línea fina, no con tarjetas.
- **La pista** usa botones del kit: "Entendido" del tamaño de un botón de verdad y, junto al "¿Te trabaste?", una X para cerrarlo.
- **El mundo se pausa** mientras está abierto el mapa de niveles: no corre el día ni salen avisos encima del mapa.
- **Presupuesto.** Avisa una vez al gastar el 80% y otra al pasarse.
- **Intro del nivel.** "Nuevo" son íconos redondos sin texto en la primera página (el nombre en el tooltip, cinco como máximo). "Para ganar" va en una cinta, como las ventanas, y volver es el botón redondo del kit.

## Animales enfermos, veterinario y playtest de niveles 7 y 8 (22/12)

- **Cada animal tiene su carita** sobre la cabeza. Las de los que están bien se esconden y aparecen al pasar por el corral; las de los que necesitan algo quedan a la vista.
- **Enfermedad** (desde el nivel 5, junto con el cuidado): un animal que pasa 90 s con hambre, sed, calor, miedo o el corral sucio se puede enfermar. Camina más lento, su carita es violeta con una cruz y llega un aviso. Si en 120 s no lo cura nadie, contagia a otro del mismo corral. Nunca se muere.
- **Lo cura sólo el veterinario**, tercer puesto de Equipo, con el mismo sueldo que los otros. Recorre los corrales y cura a los enfermos al llegar.
- **Ayudas de la ficha hasta el nivel 5**: "Llenar de pasto", "Traer animales" y los atajos que ponen lo que falta desaparecen desde el 6 (en modo libre siguen). La ficha dice qué falta y se construye desde Construir.
- **Los textos no nombran botones que no existen.** Reponer y limpiar los hace el equipo (Zoo › Equipo); la sed en un nivel sin bebederos explica la laguna.
- **Laguna**: pintar Agua dentro del corral es el agua de todos, no se vacía. La primera vez aparece un aviso que lo explica.
- **El nivel arranca al tocar Jugar**: mientras está la intro no corre el tiempo, y el contador de "¿Te trabaste?" empieza ahí.
- **La plata entra por visitante**: lo que el zoo gana se acredita de a una entrada (el precio de la entrada) con un "+$" en la puerta, no de a centavos por segundo.
- **Jerarquía de texto**: botones medianos y grandes en 20 px, subtítulos de ventana en 16 px, títulos de aviso por encima del texto. La plata siempre con $.
- **Un nivel ya ganado arranca de cero** al entrar de nuevo.

## Tu zoo, Más, barra de arriba y Avisos (22/12, tercer playtest)

- **Tu zoo** (pestaña Zoo; en la compu, el botón Zoo) va siempre en este orden: Animales, Visitantes, Dinero, Belleza, Equipo y Especies. Cada fila tiene su número a la derecha y una línea de ayuda sólo cuando algo anda mal. En modo libre, después de una línea: Fama, Otros zoos y Sacar una carta. (29/12)
- **Ajustes** va así: Mapa y Reiniciar (en modo libre, Mapa y Mis zoos; desde el mapa no hay fila), sonido, pantalla, Tu partida (con el avatar), Contar algo y Créditos. (29/12)
- **Filas con texto de lectura**: título a 20 px, explicación a 15 px, el ícono alineado con el título de la ventana. Sin caja alrededor de la lista: separadores finos.
- **Barra de arriba**: el nivel con sus estrellas (sin la meta ni la barra de avance; tocándolo se ven las metas), la plata, la **belleza** con su flor rosa y la carita. Si no entra, se ajusta sola: primero achica el nivel y los espacios, y en pantallas de 320 px esconde la carita (las caritas siguen sobre los animales).
- **Avisos**: cada aviso dice quiénes son, qué les pasa y trae un botón que lo resuelve. Si lo arregla alguien del equipo que falta, el botón es "Contratar limpiador / cuidador / veterinario" y abre Equipo; si no, "Ver el corral".
- **Puntito rojo en la pestaña Zoo** cuando falta contratar a alguien.

- **Mudar animales** es un solo panel: qué se mueve, la ✕ roja y, abajo y a todo el ancho, "Los 4 juntos" y "Uno por uno". De a uno, el modo sigue abierto hasta tocar Listo. Nada de más y menos.
- **La gente sólo pide lo que el nivel pide** (`asks` y `wants` en `levels.js`): sin meta de especies no reclama variedad, sin meta de belleza no reclama decoración.
- **Nada de afuera es zoo.** El terreno se construye entero, hasta pegado a la entrada, y el portal, las boleterías y el cerco verde lo tocan. No hay vereda alrededor: la gente sólo pisa caminos conectados con el umbral (`thresholdCells` en `land.js`), el cuadradito entre el portal y el terreno. Un corral sin camino se queja con "No hay camino para entrar".
- **Los caminos automáticos salen derechos.** `reconnect` (`path-net.js`) gasta los menos tramos posibles y, a igual costo, el recorrido con menos curvas.
- **Las tormentas** (`storm.js`, `storm-plan.js`, charcos en `post.js`): el piso se moja en segundos, los charcos reflejan lo que tienen cerca, caen tres rayos siempre afuera del terreno con su trueno demorado, y al parar sale el arcoíris si es de día. En calidad simple y mínima no hay charcos. Con menos movimiento no hay relámpagos ni gotas. El destello es suave y nunca pasa de dos pulsos.

## Siempre se entiende qué falta (25/12)

- **Una sola guía para todas las metas.** `goal-help.js` recibe la meta y el estado del zoo y devuelve una frase corta más una acción. La usan el cartel de abajo, la ventana Metas, la victoria y las pistas. Toda meta nueva necesita su tipo ahí: `tools/goal-help.test.mjs` falla si una meta de los niveles no sabe decir qué falta o no tiene botón.
- **La frase nombra al animal, el número y la cosa:** "Alpacas 6/10. Para 7/10 faltan 4 cuadraditos de roca". El botón hace eso mismo: "Poner roca".
- **Nunca se pide algo que el nivel no ofrece.** Guido, 25/12, nivel 15: *"para el 10 [...] necesitan árboles y no puedo poner árboles"*. Los niveles 11 a 15 ahora tienen árboles, y 18, 19, 20 y 29, roca. Si igual falta una herramienta, el corral dice "Es lo máximo en este nivel". Lo cuida `tools/pen-advice.test.mjs`.
- **Mientras pintás, el cartel cuenta** lo que falta y avisa "¡Listo! 7/10".
- **Metas es una lista, no tarjetas.** Una línea por meta con su estrella y su avance. Sólo la próxima está abierta, con la frase y un botón; las demás se abren al tocarlas. Guido, 25/12, sobre la versión con tarjetas: *"quedó muy feo [...] más claro y menos gigante todo"*.
- **El presupuesto se ve siempre:** debajo de la plata dice cuánto queda, y en rojo cuánto te pasaste.
- **Recorrer a pie** (`walk.js`): cámara a la altura de los ojos por los caminos, con flechas para ir de corral en corral. Las fotos sacadas así cuentan para la meta de foto.
- **Fuegos artificiales al ganar un nivel complejo** (`fireworks.js`): menos de 5 segundos, se saltean con un toque y no aparecen con movimiento reducido.

## Detalles que no se negocian (28/12)

- Una descripción de fila entra en un renglón a 360 px. Si no entra, se acorta el texto, no la letra.
- Los montos por segundo se escriben `$0,8/s`, nunca "por segundo" al lado de un número.
- Una fila en cero no se muestra (sueldos sin equipo, alimento sin animales).
- Un dato se dice una vez por ventana: si el título ya lo nombra, el cuerpo no lo repite.
- Todo botón lleva texto o un ícono que se entiende solo. Guardar no es un botón: el juego guarda siempre.
- Los números con más y menos usan el `Stepper` del kit, y las listas de opciones usan filas con flecha.
- Cada ventana se mira vacía, llena y con el máximo, a 360, 390 y 1280.

## Los menús (30/12)

- **Todas las ventanas tranquilas llevan cabecera de madera**, la misma de la tienda (`ui/screen/wood-head.css`). Ganar y perder tienen la suya.
- **"Tu zoo" es un estante** (`ui/screen/zoo-shelf.js`): cada cosa es un modelo del juego con su número en la etiqueta. Etiqueta roja sólo si hay algo que resolver; el detalle va en el nombre accesible.
- **Ajustes es una sola lista:** sonido, interruptores, "Tu partida", la ayuda y los créditos. Mapa y Reiniciar quedan fijos abajo, como los botones de cualquier ventana. Un renglón es ícono, nombre y su control (interruptor o flecha).
- **El buzón se cuenta como ayuda:** "¿Necesitas ayuda?" es lo único destacado de Ajustes. Adentro, lo primero es resolver ("Ver qué me falta" abre las metas) y después escribir. Como no hay respuesta, el final lo dice.
- **Un dato se escribe como dato:** "Espacio 30/35", "Agua 1/2". Nada de frases que expliquen el número ni de títulos que repitan la ventana.
- **El texto grande es para números.** Una frase nunca va con ese peso.

## Rendimiento de la tienda (30/12)

- Lo quieto se funde en una malla por material (`fuse.js`); el jardín y la mercadería no proyectan sombra.
- El modelo elegido se compila antes de mostrarse y quedan guardados los últimos ocho.
- Las estatuas vienen esculpidas en `m/estatuas/`. Si cambia `statues.js`, correr `node tools/statue-files.mjs`; un test avisa si quedaron viejas.

## Cómo le habla el juego al jugador (30/12)

Pedido de Guido: "que se sienta todo parte de un mismo producto, sistematizado". Hay seis canales y cada mensaje usa uno solo.

| Canal | Para qué | Cómo es |
|---|---|---|
| **Burbuja** | Quién necesita qué | Sólo dibujo: la necesidad grande y la cara chica en la esquina. Una por grupo, nunca una por animal |
| **Guía** (abajo) | La única cosa para hacer ahora | Dibujo, una línea y el botón verde. Con borde rojo cuando hay peligro (hambre fuerte, cazador, deuda), y se queda hasta que se resuelve. Desde el nivel 11 arranca plegada en "¿Qué falta?" y se abre sola si pasan 45 segundos sin avanzar o hay peligro. |
| **Aviso** (arriba) | Lo que acaba de pasar | De a uno y en fila: mínimo 2,5 s a la vista. Espera si hay una ventana abierta. Sólo la respuesta a un toque pasa adelante |
| **Ventana** | Elegir o mirar en detalle | Cabecera de madera, filas con dibujo, texto y botón a la derecha |
| **Ceremonia** | Ganar, perder, subir de fama | Rayos, premio y un botón verde que la cierra. Nunca se cierra sola |
| **Barra y campana** | El estado y las novedades | La campana cuenta sólo lo que no viste |

Reglas que salen de ahí:

- **Un problema, un dibujo, un nombre.** Burbuja, guía, corral y Avisos leen el mismo primer problema (`clashFirst`) y el mismo dibujo (`needIcon`).
- **El verde es "haz esto".** Arreglar algo se ve igual en la guía, el corral y Avisos: verde y con verbo. Lo que sólo lleva a mirar va en crema.
- **"Siguiente nivel" es siempre el verde de la derecha**, con una estrella o con tres.
- **"2/12" es un contador; "2 de 12" es una frase.** Los pasos de una lección son puntitos, no números.
- **Confirmar tiene dos salidas**, Cancelar y la acción. Sin X.
- **La letra más chica es de 14 px.**

## Cómo se escribe (30/12)

Referencia: [better-microcopy](https://github.com/rileycx/better-microcopy), de Riley Hennigh (MIT).

- **Quien lee tiene que poder adivinar qué pasa al tocar.** Acortar está mal si cambia esa respuesta.
- **Primero el botón:** el verbo y sobre qué. Después se tapa el texto y se mira qué queda sin entender: sólo eso vuelve.
- **Se dice lo que falta, no el total:** "Falta 1 bebedero", no "Necesitan 2 bebederos" cuando ya hay uno.
- **Un espacio sin nada que decir se saca.** Nada de "Todo en orden" debajo de "Para mejorar".
- **No se recorta** lo que cambia la decisión: cuánto cuesta, qué se pierde, si se puede recuperar y cómo.
- **Fuera:** repetir el título, contar cómo se usa un control que ya se ve, y arrancar con "Listo".
- **Cada texto lleva su sujeto y su unidad.** "Ya vienen" no dice quién y "faltan 3.800" no dice de qué. El dinero siempre va con "$". Recortar hasta perder eso es peor que explicar de más.
- **Un botón nunca dice sólo "Ver" o "Ir":** "Ver corral", "Ver propuestas".
- **Si se afirma, es verdad siempre que aparece.** "Ya vienen los visitantes" salía sin que nadie viniera.
- **Lo entiende alguien de 6 y alguien de 60:** "Debes dinero", no "En rojo"; "nota 7", no "7/10" suelto.

### Una palabra, una sola cosa

| Se dice | Quiere decir | No se dice |
|---|---|---|
| Fama | Los puntos que suben de categoría en Mi zoo | Las coronas internas de reputación: no se muestran |
| Nota | De 1 a 10, qué tan bien vive un animal | "con 7/10" dentro de una frase |
| Feliz / triste | Cómo está un animal | así así, regular |
| Quitar | Sacar un objeto, un camino o un corral | Vender algo |
| A otro zoo | El animal se va de tu zoo y te pagan | "Trasladar" en un botón, sin decir adónde |
| Puesto | El local de comida o bebida | Un empleo, "la valla está puesta" |
| Visitantes | La gente que entra | visitas, gente (en contadores) |
| Laguna | Agua dentro del zoo | lago |
| Cría | Un animal recién nacido | bebé |
| Mi zoo | El modo sin niveles | parque, modo libre |
| Belleza | Lo que suman los adornos | embellecer |
