# Registro de las rondas

Lo que encontró cada ronda, qué se hizo y qué se dejó como está. Leerlo antes de empezar una ronda nueva.

## Decidido, no reportar

- Una estrella ganada no se pierde, aunque después cambie el zoo.
- Un zoo vacío gana un ingreso base chico.
- Quitar devuelve la mitad; recién puesto, todo.
- La estrella de belleza se da al llegar al número.
- El catálogo de animales va en orden alfabético y sigue abierto mientras se ubica algo.
- Las flechas para agrandar un corral se ven apenas se abre.
- «Quitar» es sacar del mapa; «Eliminar» es borrar una partida. «Reiniciar» es a mitad de nivel; «Reintentar», después de perder.
- La ayuda silenciosa de plata después de tres intentos fallidos.

## Ronda 1 · 29/12/2026

Cinco críticos de Reddit y Twitter, en la versión `fe5b689`.

**Arreglado**

- Un nivel ganado con dos estrellas se perdía al recargar.
- La multa del cartel no era la que se cobraba. El presupuesto de la meta no mostraba la ayuda que ya tenías.
- Con el teléfono acostado, la ventana del corral tapaba la barra de arriba y no se podía comprar terreno.
- «Nivel 62» salía cortado en la barra.
- Agrandar un corral borraba la mezcla de suelos.
- Deshacer seguía ofreciéndose después de un nacimiento, y rompía la cuenta.
- Dos pestañas abiertas se pisaban la partida.

**No se repitió**

- Toques que a veces no abrían un corral de ovejas.
- «Más» dos veces en el teléfono.

## Ronda 2 · 29/12/2026

Ocho críticos de oficio, en la versión `475a791`.

**Arreglado**

- Un enlace armado podía abrir código ajeno desde una página interna publicada. Ya no se publica.
- Vender un animal era el botón más grande de su ficha. «Poner bebedero» cobraba sin que cambiara nada en pantalla.
- La ventana de dinero decía que ganabas mientras el saldo bajaba.
- «Texto grande» no cambiaba nada. Había siete tamaños de letra que nadie distinguía.
- Los techos a dos aguas estaban al revés, la cafetería era más baja que la gente y los leones comían manzanas.
- Todo el texto en español neutro.

**Decidido, no reportar**

- Los edificios siguen ocupando una casilla: agrandarlos rompería los zoos guardados.
- La cinta de título en todas las ventanas queda para más adelante.

## Ronda 3 · 29/12/2026

Cuatro jugadores en el mismo escenario (primeriza de 60, adolescente, experto, celular chico) y los agentes de copy, coherencia, menús, 3D, tutorial, sonido y seguridad.

**Arreglado**
- El tilde verde festejaba compras que empeoraban las cosas: ahora el color sale de comparar antes y después (`look-test/outcome.js`).
- La ayuda ofrecía pasos que no se podían pagar (`look-test/afford.js`).
- Las fugas no pasaban en los niveles comunes desde el 18/12. Ahora sí, desde el segundo día, y la multa no toca la estrella de presupuesto.
- Mensajes que se contradecían entre visitantes, guía, corral y ventanas (`look-test/one-voice.js`).
- Niveles 1 a 10 como tutorial, una necesidad por vez.
- Cartel de ayuda de una línea, textos más cortos, menús Zoo y Ajustes, 14 mundos del mapa con forma propia.

**Queda**
- "¡Tu primera entrada vendida!" puede tapar el botón de deshacer si cae en el mismo momento.
- El robot principiante no llega a la tercera estrella en los niveles 8 y 9, y no hay corrida válida en el 28.
- Nadie probó sonido ni rendimiento en un teléfono real.

**Después de publicar**
- El nivel 11 daba las tres estrellas y se trababa en la segunda parte: las cabras pedían sombra y el nivel no ofrecía sombrilla. El robot no lo vio porque ponía cosas que el nivel no ofrece. Ahora sólo usa lo que hay en el menú, y un test revisa la sombra en todos los niveles con calor.
- Pepo no podía dibujar un corral en el teléfono: el menú tapaba el mapa. Ahora queda una barra fina mientras se dibuja, y también al trazar un camino. El corral ya no se pierde si el dedo se pasa del terreno: se queda en el borde.
- «El catálogo sigue abierto mientras se ubica algo» vale para lo que se toca, no para lo que se arrastra en el teléfono.
- Las caras: sólo feliz o triste, y enfermo aparte. Nada de neutral, enojado ni dorado. Si algo que se agrega le gusta al animal, cara feliz con flecha hacia arriba; si no, cara triste con flecha hacia abajo. Si no cambia nada, no sale cara.
- La barra que aparece al elegir algo no explica el gesto («Arrastra para pintar»): sólo nombre, precio y lo que falta.
- Las crías siempre estuvieron en las fotos, pero al final de la fila y con el nombre del adulto. Ahora dicen «Cría de…» y salen antes que los adultos de su especie.
- Una meta pide una sola cosa. «Entrada a $30 y 70% contentos» al lado de «80% de visitantes contentos» eran dos porcentajes y dos acciones juntas; ahora son «10 familias pagan $30» y «80% de visitantes contentos».
- El precio de la entrada está en Dinero. Visitantes sólo cuenta qué opina la gente, y la queja por el precio lleva a Dinero.
- Ningún texto repite lo que ya se ve: salieron «Con 2 estrellas, pasas», «Son 4 partes» y el dibujo «Cómo ganas dinero».

## Ronda 4 · 29/12/2026

Un agente de textos con una sola pregunta («¿describe lo obvio?») y dos que rehicieron los niveles 11 a 20 y el modo libre.

**Arreglado**
- 30 textos que repetían un título, una meta o un dibujo. Un dato del nivel sólo aparece si no lo dice ya la meta: por eso cuatro niveles no tienen «Clave».
- Niveles 11 a 20: cada terreno pide elegir, y las dos respuestas ganan.
- Modo libre: terreno sin borde, encargos, tres obras, y un aviso con precio para el corral que no tiene camino.
- Al unir las ramas, dos partes usaban `S.sold`. Las familias que pagan el precio pedido se cuentan en `S.paid`.

**Decidido, no reportar**
- «Deshacer» va acompañado de una palabra («Corral nuevo», «Listo»): el botón solo no dice qué deshace.
- «Ahora» en el gráfico del dinero es el otro extremo de «Hace 14 s».

**Queda**
- El robot torpe no termina a tiempo los niveles 12 a 16, 18 y 20. Nadie probó el 19 y el 20 a mano.
- Con la herramienta de agua abierta, el título del panel puede decir «Falta pasto».
