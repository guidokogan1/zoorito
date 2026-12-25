# Niveles de Zoorito (v16, 21/12/2026)

Rediseño de cero pedido por Guido el 21/12: los primeros se sienten tutorial, después cada nivel es un desafío, algunos cortos y otros largos, y cada 5 niveles desde el 10 hay un jefe más largo y más difícil. Cada mundo tiene su paisaje, sus animales y una restricción que le da sentido.

## Reglas de diseño

- **Cada nivel tiene un porqué.** Enseña una cosa nueva o pone a prueba una que ya enseñó. Si no se puede decir en una línea, el nivel no va.
- **Del 1 al 9 no hay eventos.** Del 10 en adelante cada nivel elige qué eventos le tocan y cada cuánto.
- **Pasos guiados sólo del 1 al 5.** Desde el 6 el nivel muestra la meta y nada más. Si pasan tres horas del zoo sin que cambie nada, o fallan tres acciones seguidas, aparece "¿Te trabaste? Ver pista"; si pasan seis horas, la pista se muestra sola.
- **Portón de estrellas antes de cada jefe.** El jefe pide estrellas de los cuatro niveles anteriores: 9 de 12 para el 10, 10 de 12 para los demás.
- **Balance al terminar cada día:** cuánto entró, cuánto gastaste y cuántos animales no están bien.
- **Tres estrellas, se pasa con dos.** La primera es el objetivo del nivel; las otras dos son el desafío extra (presupuesto, belleza, recaudación o aguantar).
- **Los jefes son largos.** Piden armar mucho, aguantar varias horas del zoo con todo andando y juntar mucha plata, con eventos más seguidos.
- **La plata se ajusta nivel a nivel.** En el tutorial sobra; desde el desierto alcanza para la construcción más barata que gana y poco más. `tools/levels-economy.test.mjs` guarda esa construcción por nivel y falla si la plata o el presupuesto dejan de alcanzar.
- **Mecánicas nuevas de este rediseño:** agua limitada por nivel (el pozo del desierto), animales que toman menos agua (camello, cabra, zorro), metas de aguantar (todo feliz durante N horas del zoo), eventos por nivel, jefes marcados en el mapa y paisaje por mundo.

Duración: corto = 2 a 4 minutos, medio = 5 a 8, largo = 10 o más (a 1×).

## Mundo 1 · La granja (1–5) · tutorial

Pradera verde. Sin eventos, plata de sobra, casi imposible perder.

| # | Nivel | Duración | Por qué | Estrellas |
|---|---|---|---|---|
| 1 | Primer corral | corto | El ciclo básico: piso, agua y comida hacen feliz a un animal. | 2 caballos felices · gastá hasta 750 · juntá 300 |
| 2 | Cada uno su piso | corto | Cada especie quiere su piso: las alpacas piden roca además de pasto. | 3 alpacas felices · gastá hasta 850 · juntá 400 |
| 3 | Necesitan lugar | corto | El tamaño importa: cuatro ovejas no entran y hay que agrandar el corral. | 4 ovejas felices · gastá hasta 400 · juntá 400 |
| 4 | Abrir las puertas | corto | Sin camino no entra gente y sin gente no entra plata. | camino y puesto · belleza 30 · juntá 500 |
| 5 | Tu propio corral | medio | Dibujar un corral desde cero, del tamaño justo, para los cerdos. | 3 cerdos felices · gastá hasta 900 · juntá 600 |

## Mundo 2 · El zoo (6–10) · tutorial avanzado y primer jefe

Pradera con más vida. Cada nivel suma un sistema.

| # | Nivel | Duración | Por qué | Estrellas |
|---|---|---|---|---|
| 6 | Cada uno en su casa | medio | Especies distintas no conviven: burros y ciervos van en corrales separados. | 2 burros y 2 ciervos felices · gastá hasta 1.850 · ciervos cómodos |
| 7 | El lobo | medio | Los cazadores asustan: el lobo necesita corral propio, lejos de los caballos. | 2 lobos y 2 caballos felices · gastá hasta 1.050 · juntá 700 |
| 8 | La laguna | medio | Una laguna da agua a todo el corral y ahorra bebederos. | 2 caballos y 2 burros felices · gastá hasta 1.250 · belleza 35 |
| 9 | Día de visitas | medio | La gente también tiene necesidades: comida, bebida y baños. | comida, bebida y baños · juntá 1.500 · belleza 50 |
| 10 | **Jefe: La gran apertura** | largo | Graduación: todo lo aprendido junto y los primeros eventos (lluvia, chicos de escuela, una fuga). | 9 animales felices de 3 especies · todos felices 5 h · juntá 3.000 |

## Mundo 3 · El desierto (11–15) · el agua no alcanza

Arena por todos lados, calor siempre. **El pozo da para pocos bebederos** y no siempre se puede pintar agua. Los animales del desierto toman menos: un bebedero alcanza para 12 camellos o 6 cabras o zorros, pero para 3 burros.

| # | Nivel | Duración | Por qué | Estrellas |
|---|---|---|---|---|
| 11 | El pozo | corto | El agua tiene límite: el pozo da un solo bebedero, y al camello le sobra. | 3 camellos felices · gastá hasta 1.750 · juntá 1.500 |
| 12 | Cabras al sol | medio | Calor sin pausa: las cabras necesitan sombra y el pozo sigue siendo chico. | 4 cabras y 3 camellos felices · gastá hasta 1.150 · belleza 30 |
| 13 | Sed | medio | Elegir quién vive en el desierto: con dos bebederos no entran animales sedientos. | 8 animales felices · gastá hasta 2.800 · juntá 2.500 |
| 14 | El oasis | largo | Sin bebederos: tres charcos de agua tienen que regar tres corrales. | camellos, cabras y zorros felices · belleza 40 · juntá 3.500 |
| 15 | **Jefe: La gran sequía** | largo | Todo el desierto a la vez: dos bebederos, dos charcos, hambre y fugas. | 12 animales felices · todos felices 5 h · juntá 6.000 |

## Mundo 4 · La sabana (16–20) · espacio y cazadores

Pasto seco y amarillo. Manadas que piden mucho lugar, árboles para las jirafas y leones que hay que separar.

| # | Nivel | Duración | Por qué | Estrellas |
|---|---|---|---|---|
| 16 | La manada | corto | Las cebras viven en grupo: menos de tres no están bien, y piden 500 m². | 3 cebras felices · gastá hasta 500 · juntá 1.800 |
| 17 | Cuellos largos | medio | En un corral compartido los m² se suman, y las jirafas comen de los árboles. | 3 cebras y 2 jirafas felices · gastá hasta 1.800 · belleza 45 |
| 18 | Más terreno | largo | Los elefantes no entran en el terreno: hay que comprar lotes. | 2 elefantes felices · gastá hasta 4.000 · juntá 3.500 |
| 19 | El cazador | medio | Leones y cebras en el mismo zoo, nunca en el mismo corral. | 2 leones y 3 cebras felices · gastá hasta 2.200 · juntá 3.500 |
| 20 | **Jefe: El rey de la sabana** | largo | Una sabana entera con poco terreno, leones que se escapan y un inspector. | 12 animales felices de 4 especies · todos felices 6 h · juntá 7.500 |

## Mundo 5 · El río (21–25) · agua de sobra

Verde húmedo y lluvias seguidas. El agua sobra, pero los animales que nadan son caros y la lluvia espanta a la gente.

| # | Nivel | Duración | Por qué | Estrellas |
|---|---|---|---|---|
| 21 | Hipopótamos | corto | Animales que viven en el agua: el 40 % del corral tiene que ser laguna. | 2 hipopótamos felices · gastá hasta 2.100 · belleza 50 |
| 22 | Temporada de lluvias | medio | Con lluvia viene la mitad de la gente: hay que hacer un zoo que valga la pena igual. | juntá 4.000 · belleza 60 · todos felices 4 h |
| 23 | El oso | medio | Un animal caro y grande: 750 m² con agua para nadar. | un oso feliz · gastá hasta 1.400 · juntá 1.100 |
| 24 | El tigre | medio | El tigre nada y se escapa: corral con agua y atrapar a tiempo. | un tigre feliz · gastá hasta 1.350 · juntá 1.400 |
| 25 | **Jefe: El gran río** | largo | Cuatro especies de agua, lluvias seguidas y fugas, con la plata justa. | hipopótamos, oso, tigre y elefantes felices · todos felices 8 h · juntá 9.400 |

## Mundo 6 · Las estrellas (26–30) · fama

Selva y bambú. Animales famosos, exigentes y caros; la gente paga entrada y opina.

| # | Nivel | Duración | Por qué | Estrellas |
|---|---|---|---|---|
| 26 | Los babuinos | corto | Inquietos: viven aparte, necesitan juguetes y se escapan. | 4 babuinos felices · gastá hasta 1.850 · belleza 45 |
| 27 | El rinoceronte | medio | Grande, caro y de tierra: el error sale caro. | un rinoceronte feliz · gastá hasta 1.350 · juntá 1.250 |
| 28 | Lo que dice la gente | medio | La entrada y las opiniones: un zoo lindo cobra más. | 70 % de la gente contenta · entrada a $20 con 60 % contentos · juntá 5.000 |
| 29 | El ciervo real | largo | Un animal estrella exigente: corral solo, pasto, juguete y un zoo lindo. | ciervo real feliz · belleza 70 · todos felices 6 h |
| 30 | **Jefe final: El panda** | muy largo | Todo el juego: un panda 10/10, un zoo grande y feliz, todos los eventos. | panda 10/10 · 20 animales felices · juntá 21.000 |

## Mundo 7 · El pantano (31–35) · agua de sobra

Estero y lagunas. Animales que nadan y otros que no pueden mojarse.

| # | Nivel | Duración | Por qué | Estrellas |
|---|---|---|---|---|
| 31 | Los carpinchos | corto | Entrada al pantano: un grupo que vive medio en el agua. | 4 carpinchos felices · gastá hasta 1.500 · belleza 40 |
| 32 | Patas en el agua | medio | El ciervo de los pantanos comparte el estero con los carpinchos. | 3 ciervos de los pantanos felices · todos felices 3 h · juntá 2.500 |
| 33 | El tapir | medio | Tímido y nadador: un corral completo para un solo animal. | tapir 10/10 · gastá hasta 1.350 · juntá 1.600 |
| 34 | Los que no se mojan | medio | Las cabras quieren piso seco en un mundo inundado, con pocos bebederos. | 4 cabras felices · 4 carpinchos felices · belleza 50 |
| 35 | **Jefe: El gran estero** | largo | Cuatro especies de agua, felices a la vez. | carpinchos, ciervos, tapir e hipopótamos felices · todos felices 5 h · juntá 8.400 |

## Mundo 8 · El polo (36–40) · frío

Nieve y pinos. Animales que sufren el calor.

| # | Nivel | Duración | Por qué | Estrellas |
|---|---|---|---|---|
| 36 | Los renos | corto | Manada del frío: pasto y roca. | 4 renos felices · gastá hasta 2.450 · belleza 45 |
| 37 | La manada y los lobos | medio | Cazadores y presas: los lobos lejos de los renos. | 2 lobos felices sin asustar a los renos · todos felices 3 h · juntá 3.500 |
| 38 | El oso polar | medio | Grande y caro: agua fría y roca. | oso polar 10/10 · gastá hasta 3.400 · juntá 2.700 |
| 39 | Ola de calor | largo | El calor llega al polo: sombra y agua para los que la sufren. | renos y oso polar felices · todos felices 6 h · gastá hasta 700 |
| 40 | **Jefe: La expedición** | muy largo | Un zoo del frío entero, con cazadores y presas. | oso polar, renos, lobos y bisontes felices · 15 felices · juntá 10.500 |

## Mundo 9 · La selva (41–45) · calor y escapes

Árboles altos, calor siempre y escapes seguidos.

| # | Nivel | Duración | Por qué | Estrellas |
|---|---|---|---|---|
| 41 | El jaguar | corto | Felino que nada: agua y sombra. | un jaguar feliz · gastá hasta 1.850 · belleza 50 |
| 42 | Los gorilas | medio | Familia aparte, con árboles y juguetes. | 3 gorilas felices · gastá hasta 4.900 · juntá 5.000 |
| 43 | Escapistas | medio | Escapes muy seguidos: los animales contentos se escapan menos. | 5 babuinos felices · todos felices 4 h · juntá 4.500 |
| 44 | La sombra de la selva | medio | El tigre caza tapires: dos corrales, sombra y agua. | tigre y tapir felices · gastá hasta 2.450 · belleza 60 |
| 45 | **Jefe: Corazón de la selva** | muy largo | Cinco especies que no conviven, con calor y escapes. | jaguar, tigre, gorilas, tapir y babuinos felices · todos felices 6 h · juntá 13.500 |

## Mundo 10 · El gran zoo (46–50) · todo junto

Fuentes, bancos y gente. Fama, servicios y muchas especies.

| # | Nivel | Duración | Por qué | Estrellas |
|---|---|---|---|---|
| 46 | Todos los mundos | medio | Elegir qué especies entran en el terreno. | 6 especies felices · gastá hasta 4.700 · belleza 60 |
| 47 | La entrada cara | medio | Cobrar más sin que la gente salga enojada. | entrada a $30 con 70 % contentos · 80 % contentos · juntá 6.000 |
| 48 | Fin de semana largo | medio | Mucha gente: los servicios tienen que dar abasto. | 75 % contentos · todos felices 5 h · juntá 9.000 |
| 49 | La gran apertura | largo | Un zoo lindo y lleno. | 20 animales felices · belleza 85 · juntá 14.000 |
| 50 | **Jefe final: El zoo más grande** | muy largo | Todo el juego a la vez. | 10 especies felices · 30 animales felices · juntá 40.000 |

Animales nuevos para estos mundos (23/12): carpincho, tapir y jaguar son procedurales; el ciervo de los pantanos y el reno usan el modelo del ciervo real, con otro color. En el modo libre no se compran: llegan sólo por canje con otros zoos, desde Zoo de barrio (carpincho), Zoo municipal (ciervo de los pantanos), Zoo regional (reno), Gran zoo (tapir) y Zoo famoso (jaguar). Aves y reptiles llegaron después, en el mundo 11.

## Mundo 11 · Las islas (51–55) · sangre fría y aves que no vuelan

Islas de arena y roca con un faro. Seis especies con cuerpos nuevos: tres reptiles de patas abiertas y cola larga, y tres aves que caminan en dos patas.

| # | Nivel | Duración | Por qué | Estrellas |
|---|---|---|---|---|
| 51 | La tortuga centenaria | corto | Presenta las islas con un animal lento y fácil. | 3 tortugas gigantes felices · gastá hasta 2.750 · juntá 3.300 |
| 52 | Patas largas | medio | Una bandada de 6 con laguna y un corral grande para correr. | 6 flamencos y 2 avestruces felices · gastá hasta 5.200 · juntá 6.000 |
| 53 | La colonia | medio | Pingüinos con calor: agua, rocas y sombra. | 4 pingüinos felices · todos felices 4 h · juntá 3.700 |
| 54 | Sol y escamas | medio | Dos cazadores, cada uno en su corral y lejos de las tortugas. | cocodrilo y Komodo felices · gastá hasta 3.700 · belleza 50 |
| 55 | **Jefe: El faro** | muy largo | Las seis especies a la vez, con calor y escapes. | las seis especies felices · todos felices 6 h · juntá 22.000 |

El mínimo del avestruz sale del Gutachten alemán de ratites (1000 m² para hasta 3, más 200 por animal). Los de los reptiles, el flamenco y el pingüino son valores de juego sin norma verificada, y la ficha lo dice. En el modo libre las seis especies llegan sólo por canje.

## Mundo 12 · La noche (56–60) · el zoo abre con la luna

Siempre es de noche. La gente sólo camina tranquila donde hay luz: cada farol ilumina 3 cuadraditos para cada lado, y con el camino a oscuras viene el 40% de la gente. Con todo iluminado viene un 10% más que de día. Dos animales nuevos, el panda rojo y el koala, viven aparte de los demás.

| # | Nivel | Duración | Por qué | Estrellas |
|---|---|---|---|---|
| 56 | Luna llena | corto | Enseña la luz con un camino solo y los mapaches. | 3 mapaches felices · 80% del camino iluminado · juntá 1.700 |
| 57 | El panda rojo | medio | Un animal caro, tímido y trepador, sin olvidarse de los faroles. | 2 pandas rojos felices · gastá hasta 2.700 · belleza 60 |
| 58 | La siesta del koala | medio | Dos especies que viven aparte y hambre de noche. | 3 koalas y 3 mapaches felices · todos felices 5 h · juntá 6.500 |
| 59 | Noche de faroles | medio | La gente manda: luz en todo el camino y servicios. | 5 lémures felices · 95% iluminado · 75% de la gente contenta |
| 60 | **Jefe: La gran noche** | muy largo | Seis especies nocturnas, cada una en su corral. | las seis felices · todos felices 6 h · juntá 20.000 |

Los mínimos del panda rojo y del koala son valores de juego sin norma verificada, y la ficha lo dice.

## Todos los niveles con tres estrellas (25/12)

Un robot juega los 60 niveles enteros en el navegador, con los eventos prendidos, hasta sacar las tres estrellas (`tools/robot/`). En la primera vuelta faltó una estrella en cinco: 33 y 38 no decían el tamaño que pide el 10/10, el 46 tenía el presupuesto demasiado justo, y en el 47 y el 48 el robot no ponía tachos. De paso bajó la meta de plata en los niveles donde sólo quedaba esperar.

## Auditoría jugada (22/12)

Guido encontró el nivel 6 imposible: la meta decía "Ciervos cómodos: 300 m²" y no llegaba nunca. El ciervo es asustadizo y su escala de bienestar pide, antes del espacio, piso de pasto y un arbusto o árbol. La prueba de economía no lo veía porque no cobraba ni el piso ni las plantas.

Se jugaron los 30 niveles dentro del juego con el armado más barato: corrales del tamaño mínimo (o el cómodo, cuando la meta lo pide), lo que cada especie necesita (agua, comida, sombra con calor, juguete, plantas) y, si hay meta de belleza, flores de a una hasta llegar. Cada meta se leyó con su propia condición. Las de tiempo (recaudación, horas seguidas felices, gente contenta) no se esperaron: alcanza con que haya ingreso.

| Nivel | Gastó / tope | Nivel | Gastó / tope | Nivel | Gastó / tope |
|---|---|---|---|---|---|
| 1 | 680 / 750 | 11 | 1.615 / 1.750 | 21 | 2.060 / 2.100 |
| 2 | 750 / 850 | 12 | 1.075 / 1.150 | 22 | 730 / — |
| 3 | 255 / 400 | 13 | 2.525 / 2.600 | 23 | 1.295 / 1.400 |
| 4 | 245 / — | 14 | 2.650 / — | 24 | 1.210 / 1.350 |
| 5 | 700 / 900 | 15 | 2.760 / — | 25 | 5.345 / — |
| 6 | 1.460 / 1.850 | 16 | 380 / 500 | 26 | 1.810 / 1.850 |
| 7 | 995 / 1.050 | 17 | 1.770 / 1.800 | 27 | 1.260 / 1.350 |
| 8 | 1.040 / 1.250 | 18 | 3.725 / 4.000 | 28 | 380 / — |
| 9 | 630 / — | 19 | 2.110 / 2.200 | 29 | 700 / — |
| 10 | 1.510 / — | 20 | 2.675 / — | 30 | 6.700 / — |

- **Todos se pueden ganar con tres estrellas.** Los más justos son el 17 (sobran 30), el 21 y el 26 (40) y el 7 (55).
- **Se corrigieron dos metas:** la del ciervo (nivel 6) y la del panda (nivel 30), que no decía que también pide pasto.
- **En los niveles 10, 13, 15 y 26 el corral mínimo no tiene lugar para todo.** Cinco cerdos, cuatro zorros con calor o cuatro babuinos con su juguete piden más objetos que celdas tiene el corral más chico. Hay que hacerlo una o dos celdas más grande, y el presupuesto igual alcanza. La prueba de economía ya lo cuenta.

## Lo que este rediseño no tiene todavía

- El paisaje de cada mundo es el color del suelo dentro y fuera del terreno y la franja del mapa. No hay modelos nuevos (palmeras, cactus, bambú).
- No hay crecidas en el río: la dificultad del mundo 5 viene de la lluvia, las fugas y el precio de los animales.
- El progreso de niveles se reinició con esta versión (`LEVELS_VERSION = 16`): los niveles cambiaron de lugar y las estrellas viejas no corresponden.
- Desde el nivel 11 la recaudación pedida subió un 40 % respecto de las tablas de arriba (el número vigente está en `look-test/content/levels.js`).

## Objetos nuevos del catálogo (22/12)

Son 33 objetos con modelo propio. Los datos (precio, desde qué mundo, qué hacen) viven en `look-test/content/extras.js`.

- **Dónde aparecen.** En modo libre, todos. En los niveles, cada uno desde su mundo: desierto (nivel 11) los primeros, sabana (16) la cueva, la madriguera, la comida en altura, más juguetes, la tienda, el café y la estación, y río (21) el barro, la pileta y el agua fría. Sólo aparecen si el nivel ya tiene esa pestaña. Los que dan agua no aparecen en niveles que limitan bebederos o lagunas, y los que dan comida o sombra, sólo donde ya se puede poner comida o sombrilla. Los niveles 1 a 10 no cambian.
- **Siempre suman, nunca piden.** Ninguna especie necesita un objeto nuevo para estar feliz: son otras formas de cubrir lo que ya pedían (comida, agua, sombra, escondite, árbol, juguete) o un extra de plata, gente o salud.
- **Mejoras del corral.** Comida automática y bebedero grande cuentan doble y nunca se vacían. La puerta de servicio va pegada al cerco y el equipo trabaja el doble de rápido en ese corral. Refugio, cueva y madriguera son escondite para los tímidos. La sombra grande vale tres sombrillas. El aspersor baja a la mitad las chances de enfermarse; el rincón de cuarentena corta el contagio. La comida en altura vale como árbol para las jirafas. El barro refresca a cerdos, rinocerontes, hipopótamos y elefantes. La pileta da de beber como una laguna. El cartel educativo hace que el corral deje 10% más de plata.
- **Juguetes.** Todos cuentan como juguete. Cada uno tiene especies favoritas: si están en su corral, ese grupo deja 15% más de plata.
- **Para la gente.** El tacho evita los papeles cuando hay más de 20 visitantes (sin tachos, viene 8% menos gente). Mirador y juegos traen más visitantes. La tienda vende cuando la gente está contenta. El café cuenta como puesto de comida y de bebida. La estación de cuidadores acelera al equipo en los corrales cercanos. Tienda, café, juegos y estación se ven más chicos que en `objetos.html` para entrar en una baldosa.
- **Puesto de paraguas (24/12).** Desde el desierto (11), $90, al lado de un camino. Cuando llueve, la mitad de la gente llega sin paraguas y compra uno a $15 (uno por persona); la venta se ve sobre el puesto. Con puesto, la lluvia se lleva un cuarto de la gente en vez de la mitad. Donde todavía no se vende, todos traen el suyo. Reglas en `look-test/umbrellas.js`.
- **Quedaron afuera:** la loma, que espera al relieve de verdad, y el nido, porque todavía no hay crías.

## Relieve (22/12)

- En Piso hay dos herramientas nuevas: **Subir** ($20 por baldosa) y **Bajar** ($5). Se arrastran sobre el corral como el piso, y cada pasada mueve un escalón. Hay hasta tres escalones (0,8 m cada uno), con paredes de tierra, arena o roca según el piso de arriba.
- Aparecen en modo libre y en los niveles desde la sabana (16 en adelante), siempre que el nivel ya deje pintar el piso. Los niveles anteriores no cambian.
- El agua no se levanta. Para poner agua en una baldosa alta, primero hay que bajarla al ras.
- Cabra, alpaca, mono, león, tigre, panda y oso son trepadores: suben cualquier escalón. Con dos o más baldosas altas en el corral cuentan como un objeto favorito (+15% de plata), y si su hábitat ideal es roca, una baldosa alta les vale como roca. Los demás animales sólo suben o bajan de a un escalón.
- Todo lo que está arriba (objetos, decoración, animales, bosta) se apoya a la altura de su baldosa. Quitar una baldosa alta la deja al ras, y Deshacer funciona igual que con el resto.
- La loma del catálogo ya no hace falta: el relieve la reemplaza.

## Animales nuevos (22/12)

Seis mamíferos nuevos, esculpidos con los mismos cuerpos que el resto. Cada uno tiene retrato, ficha con datos reales y su propio hábitat ideal.

| Animal | Precio | Mundo | Hábitat | Lo suyo |
|---|---|---|---|---|
| Bisonte | 450 | desierto (11+) | bosque | Manada en pastizal grande. |
| Gacela | 260 | sabana (16+) | sabana | Asustadiza, mejor de a tres, convive con cebras y ñus. |
| Ñu | 400 | sabana (16+) | sabana | Manada, convive con cebras, jirafas y gacelas. |
| Guepardo | 850 | sabana (16+) | sabana | Cazador: corral propio con pista para correr. |
| Gorila | 1300 | sabana (16+) | aparte | Tímido: árboles y un juguete. No convive con otros. |
| Oso polar | 1200 | río (21+) | hielo | Laguna y rocas. Sufre mucho el calor: una sombra por oso. |

En modo libre están todos, con el nivel de fama de cada uno. Los niveles 1 a 10 no cambian.

## Pulido de animales y terreno (23/12)

- Los siete animales importados (caballo, burro, alpaca, ciervo, ciervo real, zorro y lobo) ahora tienen el sombreado liso de los esculpidos, sin facetas.
- Oso polar con cuello largo y la grupa más alta que los hombros; ñu gris pizarra con rayas en cuello y hombros; gorila con la espalda plateada difuminada; gacela con la franja negra más ancha y la panza blanca a la vista; camello con patas más gruesas.
- Las piedras del piso de roca quedan sueltas, de distintos tamaños, y ya no forman una grilla.
- Las paredes del relieve muestran capas de roca y se oscurecen al pie; el borde claro de cada escalón es fino, así que la montaña ya no parece una pila de fardos.

## Caras (23/12)

- Los herbívoros esculpidos miran con los ojos a los costados de la cabeza, no al frente, y los ojos son un poco más chicos. Babuino y gorila siguen con los ojos al frente, como los primates.
- La nariz ya no es un tubo con dos puntos: el hocico es más fino, las fosas son ranuras inclinadas y la gacela tiene la nariz oscura.
- El ñu tiene los ojos a los costados (antes caían arriba de la cabeza) y cuernos propios, que salen hacia los lados y suben.
- La cebra usa el mismo modelo con el pelaje limpio, sin escalones de píxel.

## Ayuda silenciosa (23/12)

El juego cuenta cuántas veces reiniciaste un nivel sin ganarlo (sólo cuenta si ya habías gastado algo). Nunca lo dice.

| Intentos | Ayuda | Plata al arrancar | Presupuesto | Meta de recaudación | Horas felices seguidas | Eventos |
|---|---|---|---|---|---|---|
| 1–2 | ninguna | igual | igual | igual | igual | igual |
| 3–4 | paso 1 | +15% | +10% | −15% | −25% | 40% más espaciados |
| 5 o más | paso 2 | +30% | +20% | −30% | −50% | 80% más espaciados |

Los textos de las metas no cambian: el jugador ve "Gastá hasta $X" y "Juntá $Y", y la barra de progreso se llena antes. El contador vive en `prog.tries` y se borra con los cambios de versión de niveles. Se prueba en `tools/levels-ease.test.mjs`.
