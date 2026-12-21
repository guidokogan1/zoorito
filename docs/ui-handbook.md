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
- **Estado:** Guido (el pedido) y propuesta (el mecanismo).
- **Chequeo:** `ds-check` falla con `!important` y con selectores de la lista de borrados.

**R3. Toda pieza nace en la galería antes de entrar a una pantalla.**
- **Por qué:** sin galería, cada pantalla se arregla por su cuenta.
- **Estado:** propuesta.
- **Chequeo:** un componente sin entrada en `ui-gallery` no pasa la revisión.

## Letra

**R4. Dos fuentes y siete tamaños.**
- **Fuentes:** Lilita One para títulos, números y botones; Nunito para el texto.
- **Por qué:** "muchas tipografías, muchos tamaños". Hoy hay 59 tamaños.
- **Estado:** Guido, 21/12. Eligió "Sí, esas dos y 7 tamaños".
- **Chequeo:** `ds-check` falla con un tamaño fuera de la escala.

**R5. Un texto que es una línea nunca se parte en dos.**
- **Qué se hace:** se corta con "…" o se achica el contenedor.
- **Por qué:** "Nivel 1 · Primer corral" en tres líneas con las estrellas encima.
- **Estado:** propuesta.
- **Chequeo:** el detector de roturas mide el alto de los elementos marcados como de una línea.

## Botones e íconos

**R6. Sólo ícono únicamente para lo universal; todo lo demás va con ícono y texto.**
- **Qué es lo universal:** pausa, velocidad, cerrar, ajustes, volver y deshacer.
- **Por qué:** "hay algunos botones que sí tienen que ser texto". Las pestañas del mapa sin texto no se entienden.
- **Estado:** Guido, 21/12. Eligió "Sólo los universales": pausa, velocidad, cerrar, ajustes, volver, deshacer y el "..." de Más. Todo lo demás lleva texto, incluidas las pestañas del mapa y la barra de construir.
- **Chequeo:** `ds-check` exige texto visible en todo botón fuera de esa lista.

**R7. Un solo botón cerrar: rojo, redondo, en la esquina de la ventana.**
- **Por qué:** hoy hay cuatro definiciones.
- **Estado:** propuesta.
- **Chequeo:** una sola clase de cerrar en todo el CSS.

**R8. Nunca dos carteles a la vez. No se usan los carteles nativos del navegador.**
- **Por qué:** el cartel "Piso" y el nativo "Caballos, burros, ciervos" aparecían juntos.
- **Estado:** propuesta.
- **Chequeo:** `ds-check` falla con `title=` en botones.

**R9. Todo lo tocable mide 44 px o más.**
- **Por qué:** es para jugar en el celular.
- **Estado:** propuesta.
- **Chequeo:** el detector de roturas.

## Material

**R10. Un solo material: contorno oscuro, brillo arriba y labio abajo, de botón a ventana.**
- **Por qué:** hoy conviven cuatro (íconos planos, botones brillantes, sprites 3D y vidrio oscuro). "UIs muy mezcladas entre sí".
- **Estado:** Guido (el problema) y propuesta (el material).
- **Chequeo:** la galería; ninguna superficie sin el token de material.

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
