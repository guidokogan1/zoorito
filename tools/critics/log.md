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

## Ronda 5 · 31/12/2026

Ocho jugadores en el tutorial nuevo (niveles 1 a 10): mega novato, persona de 60, docente, experto en tycoons, cazador de píxeles, apurado que saltea todo, rompetodo con el teléfono acostado y cazador de fallas 3D.

**Arreglado**
- Nivel 3: quitar el único corral congelaba el juego. También estaba publicado y se corrigió ahí.
- La mano, la ayuda y los visitantes pedían cosas distintas. La ayuda de «45 visitantes» ahora lee primero las quejas y manda a resolver la más repetida.
- El botón verde del cartel de guía repetía lo que ya señala la mano, y quedaba donde estaba «Ya lo sé»: un toque rápido compraba algo. Ya no está.
- Nivel 3: al agrandar el corral, el paso siguiente quedaba sin cartel ni mano. Pasaba en cualquier paso que cierra solo el panel del corral.
- Nivel 3: deshacer podía dejar el corral bien hecho y el paso sin cumplir.
- Nivel 4: ofrecía decorar sin tener decoración.
- Nivel 5: la meta del camino no decía hasta dónde.
- Nivel 6: agua y comida antes del escondite. El último paso pide adornos, no sólo arbustos.
- Nivel 7: se podía meter una alpaca con los lobos y un tercer lobo sin lugar.
- Nivel 8: el corral de los burros se daba por bueno lejos de la laguna. Los pasos van en el orden en que hacen falta.
- Nivel 9: arranca con la entrada cara, y el último paso es bajarla. Antes la estrella se ganaba con un toque sin sentido.
- Nivel 10: la última parte repetía la meta de visitantes con otro número. Ahora pide belleza 70.
- «¡Atrápalo!» a veces no hacía nada y cobraba la multa.
- Al recorrer a pie de noche, el cielo era de mediodía. La gente tapaba la cámara al dar la zanahoria. La mano estiraba la zanahoria antes de que llegara el animal.
- Las cabras metían la cabeza en el escalón de roca.
- Los comederos vacíos se veían llenos, y el pasto del lobo, marrón.
- El resumen del día no contaba los sueldos ni el cuidado.
- «No sé qué hacer» abría un formulario. Dentro de un nivel, ahora muestra las metas con su ayuda.

**Decidido, no reportar**
- La plata por segundo y las entradas de cada familia no coinciden segundo a segundo: la familia paga junta al entrar.
- Dos animales del mismo corral pueden tocarse un momento al cruzarse.
- La foto de cerca vale aunque el animal esté de espaldas: pedir la cara la volvía una espera.

## Ronda 6 · 31/12/2026

Cinco miradas sobre los niveles 1 a 10: jugador de Reddit, cínico de X, artista 3D, diseñador de videojuegos y diseñador de producto.

**Arreglado**
- Comida: todos los animales comían zanahoria. Ahora es un puñado de alimento en bolitas, en la mano abierta. Los peligrosos siguen sin comer de la mano. Por dentro el puesto se sigue llamando `zanahorias`, para que las partidas guardadas funcionen.
- Dar de comer: la cámara se pone de costado, el brazo tiene codo y puño, y la mano va a la boca real de cada animal. Al elefante la cámara le quedaba dentro de la cabeza.
- Nivel 9: pedía servicios antes de bajar la entrada, contra lo que decía la gente. Además el paso del precio podía repetirse sin fin.
- El cartel del tutorial avanza siempre que el paso se cumple, también desde una ventana.
- «Ya lo sé» repetía el cartel y sonaba a respuesta. Es «Saltar» y aparece a los 12 segundos.
- La ficha del corral repetía la frase del tutorial.
- Teléfono: al empezar se ven la entrada y los corrales. Las flechas de agrandar no tapan al resto.
- La mano entra de costado en los botones chicos y no los tapa.
- Entrada: una sola boletería, el cartel con los soportes al derecho, menos fardos y más contraste entre tierra y cerco.
- Un corral triste mostraba +0 en verde.
- Nivel 9: la estrella de los contentos podía decir 71% de 70% y no darse, por una condición que no decía.

**Para la próxima**
- Decidir más sin la mano desde el nivel 5.
- Nivel 8: el agua pintada compite con la laguna.
- Nivel 10: la estrella de los empleados sale casi gratis.
- Mostrar la barra de arriba de a poco en los primeros niveles, y nombrar los botones de la derecha.
- Que las categorías de Construir no cambien de lugar entre niveles.
- Rosa y Tomás se parecen demasiado.

**Decidido, no reportar**
- Los presupuestos quedan con 25 % de aire o más: salió de cómo juega Guido, no de una cuenta.

## Ronda 7 · Sentido Común · 31/12/2026

Dos copias de Sentido Común sobre los niveles 1 a 10. Veinte rarezas.

**Arreglado**
- Niveles 1 a 3: no hay visitantes, porque el zoo abre en el 4. Ahí la primera entrada se vende cuando hay camino. Si alguien se queda sin dinero antes de abrir, Rosa le da para un animal más.
- Nivel 5: quitar el tronco viejo pagaba $13 y bajaba la belleza.
- Las alpacas y las ovejas desaparecían entre niveles sin explicación. La historia lo cuenta y el nivel 4 empieza con las cuatro ovejas.
- «Puñados de tu mano» es «Dales de comer en la mano».
- Dos carteles seguidos por la misma acción durante el tutorial.
- La ficha de cada animal citaba la norma alemana. Las fuentes siguen en Ajustes.
- «Hacen fila para beber» cuando hay bebedero pero no alcanza.
- «Lejos de los caballos» en todas las islas: la distancia nunca contó. Ahora dice que no compartan corral.
- «Contentos con tu precio» medía todo, no el precio. Es «visitantes contentos».
- «¡Le di de comer a un burro!» salía cuando le daba de comer el jugador.
- Nivel 10: el dinero para los lobos ahora se explica. Los pasos de los cerdos dicen para quién es el corral.
- La meta decía «Me muero de sed». Ahora dice qué hacer: «Pon un puesto de bebidas.»
- «Empezó a llover: ya pasó» es «Paró de llover». Cuando empieza, parte de la gente se va.
- La mano ya no pone los puestos pegados entre sí.
- «Para nota 10: más tierra» cuando todo era tierra. Pide agua.
- «Especies 2/60» es «Ya conoces 2/60».

## Ronda 8 · Ojo Humano · 31/12/2026

Primera vuelta por todo el juego: la regla nueva de `qa.cjs`, las 33 pantallas en teléfono, parte en compu y el teléfono acostado.

**Arreglado**
- Ficha del corral: carita, texto y foto en tres márgenes, con un hueco en el medio.
- Barra de la cámara: dos botones arriba y uno abajo. Ahora es una fila, con íconos y un solo botón con texto. Acostado, los nombres se cortaban.
- "Tu zoo" en los niveles 1 a 3: tres en un estante y uno solo en el otro.
- Ajustes: los nombres empezaban en tres columnas.
- Dinero: el precio de la entrada flotaba en el medio.
- Ficha de especie: cuatro márgenes en cajas apiladas, y un Volver distinto al resto.
- Especies y catálogos: nombres y precios a distinta altura dentro de la misma fila.
- Equipo: dos rayas casi pegadas.
- Ventanas: la X fuera del margen, botones al pie de distinto ancho y altura, cartas con el título a la izquierda y el texto centrado.
- Compu: tres alturas en la barra de arriba, y "Cuidados" pegado a "Animales".
- Mapa: el aviso tapaba a medias el cartel del mundo.
- Acostado: los contadores de arriba se estiraban de más.

**Decidido, no reportar**
- El hueco de Victoria en las capturas rápidas: ahí van las estrellas 3D.
- La flecha de Volver queda al lado de la fila cuando el catálogo no tiene filtros.

**Segunda vuelta: Otros zoos, Fama, tienda en compu, Avisos y Mis zoos** (ya están en `ui/screens.js`)
- Fama: las medallas vecinas se cortaban antes del borde, una segunda barra repetía el número de la medalla, la línea entre categorías no se veía, los animales no arrancaban donde el título, y "Novedad" no se leía.
- Avisos en compu: el botón caía debajo del texto; ahora va al costado, como en el teléfono.
- Tienda: los objetos del paquete van de borde a borde, alineados con el nombre y el botón.
- Otros zoos y Mis zoos: nada para corregir.
- Decidido: la X de la tienda en compu queda afuera, a la izquierda, para no tapar las pestañas. El hueco que marca Fama es la barra vacía.

**Lo encontró Guido jugando**
- Nivel 4: "arranca diciéndome arrastra y yo entendí como que era arrastrar el corral". Los dos corrales ya se ven enteros y la mano pasaba sobre uno. El paso se fue; ahora empieza por "Un camino a los caballos."

### Lo encontró Guido jugando (31/12, tarde)
- «¿Está bien que haya tanta gente?» en el nivel 4: 66 personas en un camino de 12 casillas tapaban el puesto y los corrales. Ahora se dibuja 1,25 por casilla de camino (entre 14 y 66) y cada una representa a varias, como ya pasaba en los zoos enormes. La cuenta de visitantes, la plata y las estrellas no cambian.
- Aviso de Vercel: un toque en el mapa trabó la pantalla 374 ms. Al aparecer el primer visitante se compilaba un sombreador en el momento, porque el ensayo previo lo preparaba sin color. Ahora nace con color y no se compila nada en el primer camino.
- «Nivel 7 después de sacar la foto»: el toque trababa la pantalla 164 ms porque armaba el archivo de la foto en el momento. Ahora la pantalla responde primero y el archivo se arma aparte (173 → 1 ms). Acercarse a un animal también bajó (195 → 38 ms). La estrella queda ganada en el toque, aunque se cierre la cámara enseguida.
- «¿No debería ser como una montaña literal en vez de un bloque subido?»: subir el suelo dejaba un cubo de tierra. Ahora forma una montaña con cumbre, laderas de roca y pasto arriba; las casillas vecinas se unen y los animales suben inclinados. No cambian alturas, precios ni metas.
- Nivel 10, "Dibujar corral": la cámara iba al primer rincón libre y el panel lo tapaba. Ahora busca el lugar libre más cerca de lo que se está mirando, lo encuadra sin moverse si ya se ve, y el panel se achica a una barra.
- «La gente debería sentarse en el banco, ¿no?»: podía, pero casi nunca elegía el banco, y si estaba a una casilla del camino no lo alcanzaba. Ahora, después de mirar dos cosas, la familia busca un banco libre y se queda 12 a 22 segundos.
- «¿Qué son esas dos pelotas?»: las piedras sueltas del piso de roca quedaban apoyadas en la ladera de la montaña. Ahora sólo salen en terreno plano.
- «Está medio poligonal todo, tiene que ser más suave»: las rocas, la montaña, los riscos, las copas lejanas y las islas del mapa se dibujaban con caras planas, al lado de animales suaves. Ahora comparten sombreado suave. El risco dejó de ser columnas apiladas: es una meseta con laderas y franjas de color. Los cactus lejanos ya no se deforman.

## Ronda 9 · niveles 11 a 20 rehechos (31/12)

Dos críticos jugaron la versión anterior en teléfono: 11 a 15 (el 15 quedó sin terminar) y 16 a 20 (el 20 a medias). La versión nueva la recorrió el robot, no una persona.

Arreglado:
- «Agrandar» bajaba la nota (14 y 20): el botón dejaba tierra pelada y estirar a mano sí copiaba el suelo. Ahora los dos copian el suelo y completan el que pide cada especie.
- 11: el tercer camello entraba sin hacer nada. Ahora empiezan apretados y hay que hacer lugar.
- 12: la belleza venía ganada al entrar. Pasa a 60, y la guía enseña a achicar.
- 13: la parte 2 se cumplía sola. Pide 62 visitantes.
- 17: la belleza no dependía de las flores. Pasa a 65.
- El tope de gasto no apretaba en siete niveles: empiezan con más dinero que el tope.
- Un corral podía tapar la entrada: ya no.
- Se agotaban los bebederos y el precio salía en rojo, como si faltara dinero: ahora dice "Ya no quedan".
- Una presa con un cazador recibía ayuda para quedarse: ahora la guía pide separarla primero.
- "Nuevo" repetía cosas ya usadas en la parte 2 anterior; la campana traía avisos del nivel anterior; el final decía "Gastaste" sin aclarar que era la parte 1.
- Historias, datos y guía ya no se contestan ni se repiten.
- Cada nivel tiene un momento cuando los animales quedan felices: beben juntos, corre la manada, las jirafas comen del bosque, el león descansa. En el 15 termina la sequía y llueve.
- Dar de comer en la mano a veces no contaba (visto en el 16): si el animal tardaba más de 2,4 segundos en llegar, se perdía el alimento sin aviso. Ahora se lo espera mientras se acerca, y si no llega lo dice.

Queda:
- 17 y 18: la "foto de cerca" puede salir de lejos o con otros animales delante.
- 20: la "Inspección sorpresa" sólo se puede aceptar y trae multa.
- 11 y 13: aparece un molino en el corral de las cabras sin explicación.
- "Llegaron" animales que hay que comprar con el regalo.

## Ronda 10 · niveles 11 a 20, tres críticos en teléfono (31/12)

Tres críticos jugaron de principio a fin: 11 a 13, 14 a 16 y 17 a 20. Todos sacaron tres estrellas en todos.

Arreglado:
- 19: una gacela con leones decía "sin espacio" y el botón cobraba por agrandar el corral de los leones. El juego no contaba a la gacela como presa del león. Ahora no deja juntarlos y pide separarlos.
- 16: con dos especies juntas, comía de la mano la que ya había comido. Ahora se acerca la que falta.
- 12: quedaba una franja libre para ganar sin achicar el corral de los camellos.
- 14: con una sola casilla de agua, dos corrales tienen que tocar el oasis. Antes alcanzaba para todos.
- 15: la laguna se ve seca en los bordes, con barro cuarteado, y se llena cuando llueve.
- 17: "Algo tapa la valla" no decía qué. Ahora dice cuántas cosas son y las pinta de rojo.
- 18: las cabras empezaban tristes. El texto cuenta que caballos y burros pueden vivir juntos.
- 19: el corral de los leones venía hecho y la charca no servía. Ahora hay un solo bebedero y hay que decidir quién vive junto al agua.
- 20: las cebras empiezan lejos de la roca y tienen calor, como cuenta la historia. Dar de comer baja de 25 a 15. Los leones descansan de cara a la cámara, fuera de la sombrilla.
- Ninguna carta de suerte cae durante una escena, en los 10 segundos siguientes ni con el nivel ganado.
- Una foto que no cuenta dice por qué.
- "Se ensucia" sólo aparece en metas de bienestar. Los consejos sobre visitantes se quedan al menos 20 segundos.
- Un bebedero que sobra se trae con un toque. Un corral dibujado de una fila se ensancha solo.
- De la ronda 9: el molino, el texto de la inspección y "para recibirlos".

Queda:
- 20: la inspección sólo se puede aceptar.
- La carta "Nació una cría" muestra un animal adulto.
- 19: la lluvia puede cortar la gente justo en la meta de visitantes.
- 18: la meta de gasto queda muy holgada.

## Ronda 11 · niveles 21 a 30, tres críticos en teléfono (31/12)

Arreglado:
- Los botones que flotan en el mapa («Llamar al río», «¡Atrápalo!») se corrían al apretarlos y el toque caía al lado.
- 21 a 24: el puente queda por encima del agua, el tigre salta las vallas, la foto vale en cualquier parte y ninguna parte se cierra con su cartel abierto. En el 22 hay que bajar el río para que salgan 18 flores. En el 24 llegan tres tapires que no entran en el corral viejo.
- 25: con el corral bajo el agua, la ayuda dice «Primero baja el río» y ya no manda a pintar.
- 26: tres juguetes distintos valen tres cosas. La goma no se lleva un babuino que después no se puede volver a traer.
- 27: el camino de entrada es de todos y no se borra: hay que tapar. Las tres cebras piden 5 miradas y el rinoceronte aguanta 4, así que no entran en el mismo corral.
- 28: la estrella de la entrada pide $28 en vez de $20, que se cumplía sin tocar nada. Dinero muestra cuántas miradas recibe el famoso y cuántas aguanta.
- 29: agrandar el corral del famoso elige el lado con menos miradas. La ayuda ya no pide camino para quien se esconde. La meta de dinero usa el mismo número que se ve arriba.
- 30: el panda tiene que estar a la vista con nota 10, y la parte 2 pide 140 visitantes con el panda feliz. «Hacer camino» deja tres casillas, justo lo que aguanta.
- Metas de parte que se cumplían solas, más altas: 26, 28 y 29.
- Textos: «para la llegada», «Se escapan más los que están aburridos».

Queda:
- 22: si se quita un camino que se inunda, la gente queda parada donde estaba.
- 24: falta ver con los ojos a la gente cruzando el puente con el río alto.
- 25: el robot no termina la parte 2; el crítico sí la terminó a mano.
- 28: dos arbustos todavía resuelven al rinoceronte sin subir el precio.
- 29: el suelo de tierra del corral nuevo se dibuja como bosque y parece otro suelo. La foto puede salir con el animal de espaldas.
- 30: una valla de arbusto o de piedra no tapa las miradas y nada lo avisa.
- 27: la tarjeta de la cría muestra una oveja adulta, y el rinoceronte «descansa» de pie.

## Ronda 12 · niveles 31 a 40, tres críticos en teléfono (31/12)

Arreglado:
- 31: el canal no aparecía en Construir y el nivel no se podía ganar la primera vez. Tampoco aparecían la zanja (21 a 25) ni el toldo (36 a 40). Ahora están en Decoración.
- 36 y 37: mover un corral se negaba siempre con «Hay agua en medio», aunque no hubiera. Ahora cruza el hielo.
- «Cava lo marcado» no mostraba ninguna marca. Ahora se ven, y la cámara va hasta ellas.
- 33: las casillas naranjas se ven, y la línea que las explica espera a que haya un tapir. El camino de entrada no se borra: hay que esconder el corral.
- 32: «Tapar un canal la devuelve» sale mientras sirve, no después de ganar.
- 34: la lluvia llega más lejos y sí moja a las cabras. Con lluvia, la ayuda de los capibaras pide que pare.
- 35: el camino de canales marcado rodea los corrales.
- 36: si falta hielo, la ayuda pide un toldo y ya no da vueltas entre calor y frío. Con el corral sobre el hielo, primero manda a mudarlo y después a comprar.
- 38: «Llévalos a la orilla» agranda hacia el agua o manda a mover. La cuadrícula se dibuja también sobre el hielo.
- 39: hay nieve con sol en lugar de arena.
- 40: la meta de hielo dice «segundo deshielo» y no se llena antes.
- El botón del agua baja si hay un aviso arriba y se esconde con un corral abierto. Después del primer deshielo dice «Otro deshielo».
- La tarjeta de ayuda muestra al animal del que habla.

Queda:
- 31: la foto se rechaza si el corral se ensució, y el aviso no dice que es por eso.
- 32: con el agua agotada, la ayuda no señala qué canal tapar.
- 34: la segunda solución del robot no termina la parte de las ovejas.
- 36: el agua y la comida que se compran para el corral del hielo quedan ahí si se mudan sólo los animales.
- 37, parte 2: «Dibujar» puede llevar la cámara a la entrada.
- 38 y 40: nadie los terminó a mano. El robot sí.

## Ronda 13 · niveles 41 a 50, tres críticos en teléfono (01/01)

Tres críticos a mano: 41 a 44, 45 a 47 y 48 a 50. Ganaron con tres estrellas 41, 42, 43, 44, 46, 48 y 49. Cortaron por tiempo 47 (2 de 3), 45 (0) y 50 (1).

Arreglado:
- 41, 43 y 45: los arbolitos nunca crecían, porque dos funciones se llamaban igual. Ahora crecen y hay una prueba.
- 45: la ayuda dice con cuántos visitantes se va la máquina, y ya no manda a hacer caminos que existen.
- 43: si cortar el árbol rompe la meta de árboles, la ayuda propone alejar el corral. El aviso de fuga dice que salió por una rama.
- 43: cuando no hay dónde plantar sombra, la ayuda dice «Llévalos bajo los árboles».
- 44: no se hace de noche, para que la sombra siempre se vea.
- «marca verde» señalaba una marca blanca.
- 46: las frases de los personajes esperan a que pase el primer aviso, y la tienda solo ofrece las diez especies que se ofrecen.
- 48: «Rodea el camino rojo», con el botón «Dibujar».
- 49: los de la puerta tienen que vivir en otro corral. Presupuesto 3500 y 125 visitantes.
- 50: cuentan hasta 5 animales por especie, porque 31 cerdos ganaban la estrella.
- 50: en la escena final el animal gira y la cámara se acerca más.
- Quitar un corral con animales dice que recuperas parte del dinero.

Queda:
- 42: la foto del gorila vale de noche y casi a oscuras; la ayuda no dice cuántos árboles faltan por gorila.
- 44: los avisos de evento tapan la mitad del botón del sol.
- 47: se gana moviendo el corral, sin arbustos; «Taparlo» no dice qué corral; subir la entrada pide 15 toques.
- 48: el límite de $500 no aprieta. 49: la parte 2 se gana con un toque.
- 49: «Pon baños junto al camino» cuando no hay lugar junto al camino.
- 50: «Deshacer» tapa el corral donde se toca; agua y comida de a una en corrales grandes.
- El resumen del día suma sueldos sin explicarlo. La influencer se repite.
- Sin jugar a mano: el final del 50, la sombra de los árboles grandes en el 45.

## Ronda 14 · niveles 51 a 60, tres críticos en teléfono (01/01)

Arreglado:
- **Barco:** cada tarjeta dice "1 caja" o "Sin caja"; la ayuda ofrece primero lo que no gasta (pintar agua, la sombra del bosque); sin cajas ni viajes dice que liberes alguna; "Otro viaje" ya no ofrece un Deshacer que no deshacía; en la parte 2 quitar cosas devuelve la estrella de los viajes; el cartel de cajas pasa arriba cuando el barco no se ve o lo tapa un aviso; falta de espacio se dice antes que la sed.
- **Luz:** si harían falta más de dos árboles, la ayuda manda a sacar el farol; el farol muestra hasta dónde alumbra antes de confirmar; la estrella de luz pide también no molestar a nadie; el panel del corral tiene botón para la luz; si no hay lugar seguro para otro farol, no lo pide; el árbol para la nota marca una casilla que no apaga el corral; el farol tiene dibujo propio en la tienda.
- **58:** un corral de animales dormidos tampoco se puede quitar ni vaciar.
- **60:** el final cierra la ventana abierta y siempre se ve; la hoja final cuenta los felices con la luz ya repuesta.
- **Otros:** "Confirmar" se apaga sobre algo ocupado; no se ofrece quitar el camino principal; la cámara va al animal que se escapa; "4 casillas o más" en vez de 2; el haz del faro es tenue; 53 y 54 cambian la parte 2, que repetía flamencos; un animal que no quiere miradas ya no se hace viral.

Queda:
- 51, 56 y 57: las partes finales son rutina; 59 sale siguiendo las marcas, sin conflicto entre luz y oscuridad.
- 54: "Taparlo" va de a un arbusto, sin decir cuántos faltan.
- 58: "Mover" sigue visible en el corral dormido. 60: "Para nota 7" queda tapado por la X; sobra dinero al final.
- "Falta luz en su corral" muestra la cara de otro animal; "Escasea la comida" con un corral lleno pide quitar algo; la foto vale con el animal casi tapado.
- El tamaño que pide el corral para lobos (6) no alcanza para la nota (9).

## Ronda 15 · niveles 61 a 70, tres críticos en teléfono (01/01)

Arreglado:
- **62:** se ganaba sin elegir; ahora el leopardo tiene que vivir más alto que todos. **63:** agrandar era casi gratis; ahora chocan los árboles y el camino, y quitar árboles baja la belleza que pide el nivel.
- **64:** la ayuda marca el borde que hay que subir; la gente ya no se para frente a un corral que no puede ver; sale la llama, que no se usaba.
- **65:** la ayuda marca las casillas hasta el mirador y la del banco; la estrella de Rosa se pierde si se corta su camino durante la primera parte.
- **66 y 67:** primero se nombra el ruido y después la limpieza; quitar antes el comedero ya no manda a comprarlo de nuevo; dice cuántos árboles faltan; en el 67 una foto reemplaza a los 20 visitantes, que llegaban solos.
- **68:** los conejos empiezan con hambre, sin estrella regalada; la ayuda marca el camino que sobra. **70:** la despedida se ve entera antes de la parte siguiente; llegan capibaras que piden agua; una familia que ya se fue no vuelve a ofrecer la puerta.
- **Otros:** «Falta camino» dice de quién es el corral y no cuenta los vacíos; al elegir una meta, la ayuda de abajo sigue esa meta; el gasto no se muestra en negativo; «Necesitaban más espacio» ya no sale en metas de gente o belleza; partes finales que se cumplían solas, afuera (66, 67, 68 y 70).

Queda:
- 64: el bebedero sube con la tierra y queda en un pedestal. 65: en la última parte sobra el dinero y la gente sigue en el mirador con el camino cortado.
- 66: el límite de $300 no aprieta. 63: la última parte es esperar visitantes.
- 69: al quitar baños o puestos nada avisa que la gente los va a extrañar.
- 70: los fuegos artificiales tapan a los caballos. 61: «Deshacer» después de mover un corral falló 1 de 3 veces y no se pudo repetir.
- Sin jugar a mano: los arreglos de esta ronda y la escena final del 65.

## Ronda 16 · La huerta (niveles 71 y 72), tres críticos en teléfono (01/01)

Arreglado:
- **72:** la última parte se ganaba sola; ahora hay que llevarle tres animales a Rosa, que espera junto a las lechugas, y el final es la ronda alrededor de ella. El paseo dice a quién buscar, los marca con un cono amarillo y las flechas llevan hasta ellos; nadie vuelve al corral mientras los buscas.
- **72:** la lección muestra la huerta y el interruptor, no «Poner árbol»; la estrella se ve también a pie; la fila no se encima; el cielo no salta a día.
- **71:** se ve a quién alimenta el puesto. Las marcas ya no resuelven la última parte. La ayuda mira primero a los que tienen que comer.
- **71:** con el camino entre dos corrales, el puesto alimentaba siempre al más viejo y el otro no comía nunca: el nivel se podía trabar sin aviso. Ahora gana el que toca el puesto, y si ningún lugar sirve, la ayuda manda a hacer camino.
- **71:** en un corral compartido comen primero los que pide la meta.
- **Todos, desde el 11:** durante una lección, lo que no pedía se veía apagado aunque funcionaba. Pepo tocó los caminos en Huerta 1 y creyó que no andaban.
- **Otros:** un evento ya no tapa la tarjeta de una estrella recién ganada.

Queda:
- 71: juntar todas las especies en un corral resuelve la última parte; se acepta como solución. Sobra dinero al final.
- 71: los burros no muestran hambre; la ficha final cuenta los felices de ese momento.
- «belleza −12» sale en verde. Al vender el puesto en plena lección queda el texto anterior.
- La gente puede tapar la cámara al caminar cerca de un corral lleno.

## Ronda 17 · Pendientes de los niveles 21 al 72 (01/01)

Arreglado:
- **Foto pedida:** ya no cuenta a oscuras, con el animal tapado, de espaldas o muy lejos, y dice cuál de las cuatro fue. Si el animal no está feliz, dice qué le falta.
- **Cría:** la carta muestra al adulto con su cría.
- **Arbustos:** la ayuda dice cuántos faltan y para quién. Cambiar la valla avisa que no tapa las miradas.
- **Luz:** «Falta luz» dice de qué animal.
- **Agua y comida:** un solo toque pone todo lo que falta («Poner 3 por $180»), desde el 11. «Escasea la comida» no sale si no hay lugar para otro comedero.
- **32:** con el agua agotada, marca el canal que se puede tapar sin secar a nadie.
- **49:** si no hay lugar junto al camino para el baño, pide camino. **69:** al quitar el último baño o puesto, avisa que la gente lo va a notar.
- **22 y 65:** quien queda del otro lado de un camino cortado se va a su casa.
- **44:** el botón del sol baja cuando hay un aviso. **50:** el cartel de «Deshacer» deja tocar lo que tiene debajo, salvo el botón. **58:** el corral dormido ya no ofrece «Mover».
- **47:** mantener apretado sube o baja el precio de corrido.
- **19:** la lluvia y el apagón no salen cuando falta poco para la meta de visitantes. La influencer viene una vez por nivel. **20:** la inspección se puede rechazar.
- **70:** los fuegos artificiales suben y no tapan a los caballos. «belleza −12» sale en rojo, aparte de lo que te devuelven. El resumen del día separa compras de sueldos.
- **Tamaño del corral:** si la meta es una nota, el tamaño sugerido ya alcanza para esa nota.
- **Finales:** 49 pide 80% con nota 8; 51, 3 tortugas con nota 9; 56, mapaches y lémures con nota 8; 57, 2 pandas rojos con nota 9; 59, zorros y lémures con nota 8; 63, una foto. (Corrección: el 49 seguía terminando en 160 visitantes; se cambió en la ronda 18.)

Probado: el robot gana con tres estrellas 22, 28, 32, 36, 42, 47, 49, 50, 51, 54, 56, 57, 59, 63, 65 y 69; con el plan B, 51, 57, 59 y 63. Nadie jugó a mano los finales nuevos.

Queda:
- 28: dos arbustos todavía resuelven al rinoceronte; 47: mover el corral también. Se aceptan como soluciones.
- 18, 48 y 66: el límite de gasto no aprieta. No se baja para no romper partidas empezadas. 60, 65 y 71: sobra dinero al final.
- 36: lo comprado para el corral del hielo queda ahí si se mudan sólo los animales. 37: «Dibujar» puede llevar la cámara a la entrada.
- 29: la tierra del corral nuevo parece bosque. 27: el rinoceronte «descansa» de pie. 64: el bebedero queda en alto. 11 y 13: un molino sin explicar.
- 60: «Para nota 7» tapado por la X, sin reproducir. 61: «Deshacer» después de mover un corral, sin reproducir.
- 71: los burros no muestran hambre; al vender el puesto en plena lección queda el texto anterior.
- Sin ver a mano: 24 con el río alto, final de 50 y 65, sombra de los árboles grandes en 45.

## Ronda 18 · Los finales nuevos (49, 51, 56, 57, 59 y 63), tres críticos en teléfono (01/01)

Arreglado:
- **Todos, grave, de la ronda 17:** «Deshacer», «Otro viaje» y «Poner comida» en los carteles no recibían el toque, que pasaba al mapa. Salió solo y primero (`e0c9b38`). Hay una prueba que lo cuida.
- **49:** terminaba esperando 160 visitantes. Ahora llega un tigre y hay que hacerle lugar.
- **51:** la última parte podía ganarse sola. Ahora falta traer a la tortuga más vieja y que las 4 tengan nota 9. Los textos ya no se contradicen con la edad ni con los flamencos. Sin cajas, la ayuda de belleza ofrece otro viaje.
- **56:** el texto prometía un conflicto de luz que no llegaba; se cambió el texto, la meta sigue.
- **57:** llega un tercer panda rojo y los 3 tienen que tener nota 9.
- **59:** zorros y lémures tienen que vivir a una casilla o menos, felices: unos quieren luz y otros no.
- **63:** el texto habla de una cabra, que es lo que pide la meta.
- **Foto pedida:** desde arriba o con otra especie dice por qué no cuenta; con la cabeza tapada o casi de espaldas, tampoco cuenta. Al abrir la cámara de noche en un nivel de día, se pone de día.
- **Nota:** «Para nota N» dice la nota que de verdad se alcanza con ese paso.
- **Suelo:** la ayuda marca qué casillas pintar.
- **Eventos:** no llegan justo después de empezar una parte. **Cuidadores:** caminan sobre la loma, no adentro.
- **24:** la última parte pedía 70 visitantes y el robot no pasaba de 68; ahora son 60.

Probado: el robot gana con tres estrellas 49, 51, 56, 57, 59 y 63 (57 y 59 con los dos planes, 49 y 51 también) y los niveles con foto 7, 17, 18, 24, 26, 29, 31, 33, 38, 42, 52, 61 y 67. Nadie jugó a mano los finales cambiados en esta ronda.

Queda:
- Sin ver en pantalla: las casillas marcadas para pintar, los cuidadores sobre la loma y la pausa de los eventos (probado sólo por código).
- La cámara de fotos puede quedar dentro de un árbol.
- «3/8» al lado de «nota 8» se puede leer como una nota. «3 escalones valen una casilla» cuesta entenderlo.
- La inspección puede repetirse en un mismo nivel. 63: belleza 95 son dos toques.
- La ayuda nunca sugiere quitar un árbol. «Agrandar» a veces pide un segundo toque sin decir por qué.
- 49: un reno escapó de un corral recién aprobado con nota 8, visto una vez. 51: el reloj de flores solo resuelve la belleza.

## Ronda 19 · Los finales de 49, 51, 57 y 59 jugados a mano, y dar de comer (02/01)

Arreglado:
- **Dar de comer (pedido de Guido):** ocho toques rápidos tardaban 4,4 s de juego y el primer bocado 1,35 s; a veces se perdían con «No llegó hasta ti». Ahora son 1,7 s y 0,6 s. Con apuro, el alimento sale volando hasta la boca; con un solo toque, el animal viene a comer de la mano y, si no llega, igual se lo tira. El cartel ya no existe.
- **La mano (pedido de Guido):** era de cilindros sueltos. Ahora es una sola pieza con palma, dedos, pulgar, pliegues y manga con caída. Se genera con `tools/hand/make-hand.py` (Blender, numpy y scikit-image) y vive en `look-test/hand-shape.js`.
- **49 y 51:** el que ya vive en el otro corral de la entrada cuenta como instalado. El suelo que falta se marca en el piso también desde la ficha. «Agrandar» marca en rojo lo que estorba. El barco dice «Barco en camino».
- **57:** se ganaba solo si ya había tres pandas. Ahora llega la mamá y se pide más nota de la que el corral ya tiene.
- **59:** se ganaba solo y no había conflicto de luz. Ahora los zorros no toleran ni una casilla con luz.
- **Mover un corral:** marca un lugar que sirve y después ofrece «Deshacer».

Probado: el robot gana con tres estrellas 1, 49, 51, 56, 57 y 59 (51, 57 y 59 también con el segundo plan). La mano se miró con caballo, jirafa y lémur de noche.

Queda:
- Los animales bajos quedan tapados en parte por la valla al darles de comer.
- Unos segundos con visitantes adentro de un corral recién movido.
- 49: dónde poner al tigre casi no se decide. 51: la última parte es corta.
