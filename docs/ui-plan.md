# Plan de UI: de prolijo a nivel juego de primera

Fecha: 21/12/2026. Estado: propuesta, esperando el OK de Guido.

## 1. Diagnóstico honesto

La v18 cambió la piel pero no el esqueleto. Hoy conviven tres sistemas de estilos apilados: el viejo (`game.css`, `catalog.css` y 14 archivos más), el v3 y la capa `toy.css` que pisa a los dos. Lo que la capa nueva no pisó quedó con la cara vieja, y eso es lo que se ve "trucho".

### Números del código

| Medida | Hoy | Meta |
|---|---|---|
| Archivos CSS | 18 (5.124 líneas) | 1 sistema, unos 15 archivos chicos, menos de 2.500 líneas |
| Tamaños de letra distintos | 59 | 7 |
| Radios de borde distintos | 57 | 4 |
| `!important` | 11 | 0 |
| Definiciones del botón cerrar (`.x`) | 4 en 3 archivos | 1 |
| Tipos de ventana | 5 (modal, panel, sheet, ctx, zu-dialog) | 2 (ventana y hoja de abajo) |

### Bugs que se ven en las capturas del 21/12

**Barra de arriba**
1. Los botones de la izquierda (mapa, reiniciar, campana) se estiran al alto de la barra y quedan como cápsulas altas.
2. La tarjeta del nivel parte "Nivel 1 · Primer corral" en tres líneas, y las estrellas se le montan encima.
3. Las pastillas de plata, gente, felicidad y fama tienen anchos distintos, son óvalos enormes y empujan todo.
4. La felicidad muestra "-" en vez de algo que se entienda.
5. El ícono de reiniciar (flecha a la barra) y la campana no dicen qué hacen.

**Catálogo**
6. La X con cuadrado gris es el botón cerrar viejo (`game.css:77` y `:369`): nunca lo rediseñé.
7. La tarjeta "Pasto" tiene un borde negro abajo, también del estilo viejo.
8. El precio usa un ícono naranja que no parece una moneda, y el texto "c/100 m²" queda apretado.
9. El cartel "Piso" tapa el botón elegido, y encima aparece el cartelito nativo del navegador ("Caballos, burros, ciervos"). Son dos carteles a la vez.
10. El último botón de la barra de construir queda cortado.
11. El ícono del título (rodillo naranja suelto) no sigue el mismo tratamiento que los botones.

**Mapa**
12. Las pestañas de abajo son sólo íconos (mapa, valija, libro, ticket) y no se entiende qué es cada una.
13. Los niveles bloqueados son manchas grises, y sus nombres están en gris sobre verde, casi ilegibles.
14. La decoración mezcla tres lenguajes: íconos blancos planos (árbol, pino), un sprite 3D (la vaca) y un patrón de manchas.
15. "Mundo 1 La granja" es una pastilla negra, otro sistema más.
16. El título "Zoorito" usa la tipografía de display con contorno, "Jugar nivel 1" usa otra variante y las etiquetas usan una tercera.
17. No se ve dónde está el jugador ni cuál es el próximo nivel, más allá del número grande.

### Causa de fondo

- **Cuatro materiales a la vez:** íconos planos blancos, botones brillantes, sprites 3D y pastillas de vidrio oscuro. Los juegos buenos usan uno solo.
- **Me fui al extremo con "sólo íconos":** un ícono sin texto sirve para lo universal (pausa, cerrar, ajustes, volver, velocidad). Para todo lo demás va ícono más texto.
- **No hay una galería de componentes:** cada pantalla se arregla por su cuenta y nadie ve el conjunto.

## 2. Contra qué nos medimos

Royal Match, Candy Crush Saga, Gardenscapes, Hay Day y Township. Lo que sigue es lo que sé de estos juegos, no lo verifiqué en vivo esta sesión.

| Pieza | Cómo lo resuelven |
|---|---|
| Material | Uno solo: superficies gruesas con contorno oscuro de 2 px, brillo interno arriba y "labio" de 4 a 6 px abajo. Todo, de botón a ventana, está hecho de lo mismo. |
| Ventanas | Cinta (ribbon) con el título arriba, cuerpo crema, un solo botón grande abajo, y una X roja redonda en la esquina superior derecha, montada sobre el borde. |
| Monedas y recursos | Cápsulas de alto fijo, con el ícono más grande que la cápsula montado a la izquierda, el número en tipografía de display con cifras de ancho fijo y un "+" a la derecha cuando se puede comprar. |
| Navegación de abajo | De 3 a 5 pestañas, siempre con ícono y texto. La elegida sube y se agranda. |
| Mapa | Nodos con tres estados claros: hecho (color y estrellas), actual (grande, late, con el avatar encima) y bloqueado (gris, con el número visible). El nivel complejo tiene otra forma. Un camino continuo y carteles de cada mundo. |
| Antes de jugar | Número de nivel enorme en la cinta, metas con íconos grandes y un único botón verde "Jugar". |
| Ganar | Cinta, estrellas que aparecen de a una con sonido, números que suben contando y un botón "Seguir". |
| Movimiento | Todo entra con un pequeño rebote, los botones se aplastan al tocarlos y las monedas vuelan al contador. |
| Letra | Display (tipo Lilita) para títulos, números y botones. Una sans redonda (tipo Nunito) para el texto. Contorno sólo en las cintas. |

## 3. Lo que no puedo hacer (dicho antes de empezar)

El nivel Candy Crush tiene dos mitades:

- **El sistema** (botones, ventanas, barras, estados, movimiento, consistencia): lo puedo hacer entero con CSS y SVG.
- **El arte pintado** (fondo del mapa ilustrado, personajes, carteles de madera con textura, íconos con volumen): no puedo generar arte raster. Dibujarlo a mano en SVG no es alternativa: ya probamos y queda flojo.

Para el arte hay tres caminos, y la elección es de Guido:

- **A. Sin arte nuevo.** El sistema llega a "Royal Match sin ilustraciones". El mapa usa los sprites 3D de los animales que ya renderizamos, más tiles y caminos limpios.
- **B. Packs CC0.** Kenney u OpenGameArt (este último el proxy lo deja pasar). Hay que encontrar uno que combine con nuestro 3D.
- **C. Generador de imágenes.** El conector de Figma tiene `generate_image`. No lo probé; habría que ver si da algo coherente antes de comprometerse.

Mi recomendación: **A ahora y C de prueba para el fondo del mapa**. El sistema rinde con o sin arte, y el arte sin sistema no salva nada.

## 4. El plan, por fases

**Columna vertebral: `docs/ui-handbook.md`.** Antes de cada fase te hago las preguntas de esa fase. Cada respuesta tuya se vuelve una regla con su porqué y su chequeo, y el código se ajusta a las reglas, no al revés. Las reglas que hoy dicen "propuesta" no valen hasta que digas sí.

Cada fase termina con capturas a 390 y a 1440 y una ronda de revisión de Guido antes de pasar a la siguiente.

### Fase 0 · Inventario y galería (1 sesión)

1. Lista de cada pantalla y estado: barra de arriba, barra de construir, catálogo por pestaña, hoja de corral, menú contextual, intro (pasos 1 y 2), metas, resumen, ganar, perder, balance del día, pistas, mapa, tienda, personal, ajustes, guía de especies, toasts y coach.
2. Captura base de todo eso a 390, 768 y 1440. Es el "antes".
3. Página `look-test/ui-gallery/`, que muestra cada componente en todos sus estados (normal, apretado, deshabilitado, bloqueado, elegido, nuevo, con número largo). Es la fuente de verdad del sistema.

Listo cuando: la galería muestra cada componente y hay captura de cada pantalla.

### Fase 1 · Fundamentos (1 sesión)

Todo en `ui/tokens.js`; `ds-check` se endurece para que nada se salga.

**Escala de letra (7 pasos)**

| Token | Uso | Fuente |
|---|---|---|
| display-xl 40 | número de nivel, estrellas ganadas | Lilita |
| display-l 28 | título de ventana (en la cinta) | Lilita |
| display-m 20 | botones grandes, números de recursos | Lilita |
| display-s 16 | botones medianos, pestañas | Lilita |
| body-l 17 | texto de ventana | Nunito 700 |
| body-m 15 | descripciones, tarjetas | Nunito 700 |
| body-s 13 | etiquetas, precios chicos | Nunito 800 |

**El resto de los fundamentos**

- **Espacios:** escala de 4 (4, 8, 12, 16, 24, 32).
- **Radios:** 4 (8 chip, 14 botón, 20 tarjeta, 28 ventana), más el redondo.
- **Material único:** contorno de 2 px en el tono oscuro del color, labio de 4 px abajo, brillo interno arriba. Al apretar baja 3 px y el labio se achica.
- **Colores por rol:**
  - crema (superficie) y tinta (texto);
  - verde (acción principal), azul (secundaria), rojo (cerrar y peligro);
  - dorado (premios y estrellas), pizarra (neutro).
  - Cada uno con los tonos claro, base, labio y contorno.
- **Tamaños de toque:** mínimo 44 px. Botones en tres alturas: 56, 44 y 36.
- **Reglas nuevas de ds-check:** fallar si aparece un `font-size` fuera de la escala, un radio fuera de los 4, un `!important`, o un `title=` en un botón (los carteles van con nuestro tooltip).

### Fase 2 · Componentes (2 sesiones)

Uno por archivo, con su lugar en la galería.

| Componente | Variantes y reglas |
|---|---|
| Button | principal, secundario, peligro, fantasma × L, M, S. Ícono más texto por defecto. |
| IconButton | redondo. Sólo para pausa, velocidad, cerrar, ajustes, volver y deshacer. |
| CloseButton | rojo y redondo, montado sobre la esquina de la ventana. Uno solo en todo el juego. |
| ResourcePill | alto fijo de 40. Ícono de 44 montado a la izquierda, número en display-m con cifras de ancho fijo, "+" opcional, ancho mínimo fijo para que no salte al cambiar el número. |
| Window | cinta con título, cuerpo crema, pie con 1 o 2 botones. En el celular, la hoja de abajo con agarrador. |
| ItemCard | catálogo: imagen arriba en un fondo de color, nombre, precio con moneda. Estados: elegida (anillo), bloqueada (candado y "Nivel 6"), sin plata (precio en rojo), nueva (cinta "Nuevo"). |
| Tabs | ícono más texto siempre. La elegida se levanta. |
| Tooltip | uno propio, que no tapa lo que señala, con una flecha. Se borran todos los `title` nativos. |
| Stars | estrella sólida dorada o hueca con contorno, en tres tamaños. |
| Progress | barra con labio, relleno con brillo y el texto adentro o al lado, nunca encima de otra cosa. |
| GoalRow | ícono grande, número en display y texto corto. Hecha o pendiente. |
| LevelNode | hecho, actual, bloqueado, nivel complejo y portón de estrellas. |
| Toast y Coach | crema con contorno, sin vidrio. |

### Fase 3 · Sacar lo viejo (1 sesión, en paralelo a la 4)

1. Cada vez que un componente entra, se borran sus selectores viejos. No se pisan.
2. `toy.css` deja de ser una capa de encima y pasa a ser la base. Se borran `legacy` y `v3` de `layers.css` cuando queden vacías.
3. Se unifican las ventanas: modal, panel, sheet, ctx y zu-dialog quedan en Window y Sheet.
4. Meta: menos de 2.500 líneas de CSS y cero `!important`.

### Fase 4 · Pantallas, una por una (3 o 4 sesiones)

Cada pantalla tiene su lista de "listo cuando".

**4.1 Barra de arriba** (hecha el 21/12: ver "Cómo se aplica (fase 4.1)" en el handbook)
- **Izquierda:** botón redondo de menú (que adentro tiene mapa, reiniciar y avisos) y la tarjeta del nivel con el título en una línea (se corta con "…"), tres estrellas chicas a la derecha y la barra de progreso abajo.
- **Derecha:** plata, visitantes y felicidad en ResourcePill de ancho fijo. La felicidad va como una carita con el porcentaje; sin animales dice "Sin animales". La fama va dentro de la tarjeta de visitantes.
- **Velocidad:** un control segmentado chico (pausa, 1×, 3×).
- **Celular:** plata y felicidad arriba, el resto al tocar.
- **Listo cuando:** nada se parte en dos líneas a 390, todo mide 44 de alto y no hay nada que no se entienda sin pasar el mouse.

**4.2 Barra de construir y catálogo** (hecha el 21/12: ver "Cómo se aplica (fase 4.2)" y "(fase 4.2b, catálogo)" en el handbook)
- **Escritorio:** botones de 56 con el nombre abajo, en display-s. Así dejan de hacer falta los carteles.
- **Celular:** grilla de 4 columnas con ícono y nombre.
- **Catálogo:** Window con cinta, CloseButton rojo, ItemCard en grilla y filtros en chips.
- **Listo cuando:** no hay dos carteles a la vez, ningún botón queda cortado y no queda ningún estilo viejo (lo chequea un script que busca los selectores borrados).

**4.3 Hoja de corral y menú contextual** (hecha el 21/12, rehecha como ficha que cuenta y no construye: ver "Cómo se aplica (fase 4.3)" en el handbook)
- Misma Window o Sheet.
- Las acciones (Mover, Agrandar, Vender) van como Button con texto.
- Vender usa la variante de peligro.

**4.4 Intro, metas, ganar, perder, balance y pistas**
- **Intro:** número de nivel en display-xl dentro de una cinta, los animales que llegan y un solo botón verde "Siguiente" o "Jugar".
- **Ganar:** las estrellas aparecen de a una (0,4 s cada una, con sonido), la plata y los visitantes suben contando, y abajo van "Seguir" (verde) y "Repetir" (fantasma).
- **Perder:** qué faltó, con la meta en rojo, y "Reintentar".
- **Ganar con menos de tres** (hecho el 21/12): dice qué estrella falta y por qué, y ofrece "Seguir jugando" si todavía sale o "Reintentar" si se perdió el presupuesto. Ver "Cómo se aplica (fase 4.4)" en el handbook. Intro, metas y perder también hechos el 21/12 (ver "Cómo se aplica (fase 4.4, intro, metas y perder)"). La plata y la gente contando en la victoria, hecho el 22/12 (ver "Cómo se aplica (victoria que cuenta)").

**4.5 Mapa** (hecho el 21/12 como islas 3D, ver "Cómo se aplica (fase 4.5, mapa de islas)" en el handbook; el avatar del pin, el 22/12)
- **Nodos:** cada uno de los cinco estados de LevelNode. El actual late y tiene encima un marcador con la cara del animal del mundo.
- **Bloqueados:** gris claro con el número visible. Sus nombres se ocultan hasta desbloquear, o se muestran en crema con contraste.
- **Nivel complejo:** escudo o corona, más grande. El portón de estrellas muestra "★ 12" para entrar.
- **Cartel de cada mundo:** cinta de madera o crema (no pastilla negra), con el nombre y "3/5 niveles".
- **Decoración:** un solo lenguaje. Mi propuesta es usar sólo los sprites 3D de los animales y objetos del juego. Afuera los íconos planos blancos.
- **Pestañas de abajo con texto:** Mapa, Tienda, Guía y Pase (o el nombre que tenga cada una).
- **Barra de arriba:** volver, "Zoorito" en display-l sin contorno, estrellas totales en ResourcePill y ajustes en IconButton.
- **Botón "Jugar nivel N":** Button principal L, el mismo componente que en el resto.

**4.6 Tienda, personal, ajustes y guía** · hecha el 21/12
- Window más ItemCard más Tabs. Sin piezas propias.

### Fase 5 · Movimiento y respuesta (1 sesión) · hecha el 22/12

- **Entradas y toques:** las ventanas entran con escala de 0,9 a 1, con rebote, en 220 ms. Los botones se aplastan al tocarlos.
- **Números:** los contadores suben contando, y al ganar plata una moneda vuela al contador.
- **Mapa:** cuando se desbloquea un nodo, se rompe el candado y el camino se pinta hasta el nodo nuevo.
- **Sonido y accesibilidad:** cada tipo de botón tiene su sonido. Todo respeta "menos movimiento".

### Fase 6 · Control de calidad automático (se arma en la fase 0 y corre siempre) · hecha el 22/12

1. **Matriz de capturas:** cada pantalla en 390, 768 y 1440, en cada estado.
2. **Detector de roturas:**
   - texto partido donde no debe (alto mayor a una línea en elementos marcados como de una línea);
   - elementos fuera de la pantalla;
   - elementos que se pisan;
   - botones de menos de 44;
   - contraste menor a 4,5:1.
3. **ds-check endurecido**, de la fase 1.
4. **Ronda de críticos** (composición, textos y patrones) sobre las capturas, antes de mostrarle cada fase a Guido.

## 5. Orden y tiempo

| Fase | Sesiones | Qué ve Guido al final |
|---|---|---|
| 0 Inventario y galería | 1 | las capturas del "antes" y la galería vacía con la lista |
| 1 Fundamentos | 1 | la galería con letra, colores y el material único |
| 2 Componentes | 2 | la galería completa, para aprobar antes de tocar pantallas |
| 3 + 4 Pantallas y limpieza | 3 o 4 | pantalla por pantalla: barra de arriba, construir, ventanas, mapa |
| 5 Movimiento | 1 | el juego andando con todo el feedback |
| 6 Calidad | (continuo) | el reporte de roturas en cero |

En total son entre 8 y 10 sesiones. Lo más importante es la fase 2: si la galería está bien, las pantallas salen solas.

## 6. Decisiones de Guido antes de arrancar

1. **El arte:** A (sin arte nuevo), B (packs CC0) o C (probar un generador para el fondo del mapa). Mi recomendación: A más una prueba de C.
2. **Tipografía:** mantener Lilita One y Nunito. Son el estándar del género; el problema son los 59 tamaños, no las fuentes.
3. **Los arreglos rápidos:** mientras arranca el plan, ¿arreglo ya los 17 bugs de la lista con un parche? Mi recomendación: no. Se arreglan solos en la fase 4, y un parche ahora es más capa encima de capa, que es justo lo que rompió esto.
