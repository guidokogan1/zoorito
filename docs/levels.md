# Niveles de Zoorito (v16, 21/12/2026)

Rediseño de cero pedido por Guido el 21/12: los primeros se sienten tutorial, después cada nivel es un desafío, algunos cortos y otros largos, y cada 5 niveles desde el 10 hay un nivel complejo más largo y más difícil. Cada mundo tiene su paisaje, sus animales y una restricción que le da sentido.

## Reglas de diseño

- **Cada nivel tiene un porqué.** Enseña una cosa nueva o pone a prueba una que ya enseñó. Si no se puede decir en una línea, el nivel no va.
- **Del 1 al 9 no hay eventos.** Del 10 en adelante cada nivel elige qué eventos le tocan y cada cuánto.
- **Pasos guiados del 1 al 10 (31/12).** Antes eran del 1 al 9. Ver "La guía que enseña". Desde el 10 el nivel muestra la meta, salvo que estrene algo. Si pasan tres horas del zoo sin que cambie nada, o fallan tres acciones seguidas, aparece "¿Te trabaste? Ver pista"; si pasan seis horas, la pista se muestra sola.
- **Portón de estrellas antes de cada nivel complejo.** El nivel complejo pide estrellas de los cuatro niveles anteriores: 9 de 12 para el 10, 10 de 12 para los demás.
- **Balance al terminar cada día:** cuánto entró, cuánto gastaste y cuántos animales no están bien.
- **Tres estrellas, tres cosas distintas (31/12).** Guido: "me decís 4 ovejas felices y después otra de ovejas cómodas". Ninguna estrella repite el animal o el bienestar de otra: si una pide que estén felices, las demás piden otra cosa (gente, zanahorias, presupuesto, belleza, foto, paseo, luz, altura). Lo cuida `tools/story.test.mjs`.
- **Tres estrellas, se pasa con dos.** La primera es el objetivo del nivel; las otras dos son el desafío extra (presupuesto, belleza, comodidad, visitantes o una foto).
- **En los niveles 1 a 10 ninguna estrella llega sin que un paso la enseñe, y el nivel no se cierra a mitad de la lección (31/12).** Guido, jugando el 1: "nunca me dijo que ponga otro caballo.. ¿esto lo planeaste bien?". A las dos estrellas la partida queda ganada, pero sigue hasta la tercera si falta enseñarla. Si el nivel empieza con menos animales de los que pide, la guía tiene un paso que dice que los traigas. Las dos cosas las cuida `tools/guide-steps.test.mjs`.
- **El camino que pide la guía va hasta donde esté el corral.** Un paso con `road: "cerdo"` calcula el tramo; una ruta fija dejaba trabado a quien ponía el corral en otro lado.
- **Los niveles complejos son largos.** Piden armar mucho, mejorar los corrales y llenar el zoo de gente, con eventos más seguidos.
- **La plata se ajusta nivel a nivel.** En el tutorial sobra; desde el desierto alcanza para la construcción más barata que gana y poco más. `tools/levels-economy.test.mjs` guarda esa construcción por nivel y falla si la plata deja de alcanzar.
- **El presupuesto deja al menos 25% de margen sobre la construcción más barata (25/12).** Antes dejaba entre 6 y 12%, y Guido jugó cuatro veces el nivel 13 sin lograrlo. Pasarse no pierde la estrella para siempre: vender devuelve la mitad y deja de contar como gasto. Para darla, el objetivo principal tiene que seguir cumplido. La prueba exige el margen.
- **Dar de comer y pasear están en todos los mundos (30/12).** Desde el nivel 1, algunas familias traen alimento y le dan a cualquier animal que no cace; con un puesto (en el 4 y desde el 10) compran más. Desde el 6, las especies tranquilas pueden salir a pasear: se activa en su corral y salen sólo si están felices. No cambia ninguna meta ni el dinero de un nivel. Pedido de Guido.
- **Mecánicas nuevas de este rediseño:** agua limitada por nivel (el pozo del desierto), animales que toman menos agua (camello, cabra, zorro), metas de aguantar (todo feliz durante N horas del zoo), eventos por nivel, niveles complejos marcados en el mapa y paisaje por mundo.

Duración: corto = 2 a 4 minutos, medio = 5 a 8, largo = 10 o más (a 1×).

## Mundo 1 · La granja (1–5) · tutorial

Pradera verde. Sin eventos, plata de sobra, casi imposible perder.

| # | Nivel | Duración | Por qué | Estrellas |
|---|---|---|---|---|
| 1 | Primer corral | corto | Un caballo solo con sed, hambre y sin pasto. Todo resuelto, sigue triste: te acercas a pie, le das alimento en la mano y entiendes que le falta compañía. | agua y comida para tu caballo · 2 caballos felices · dale de comer en la mano |
| 2 | Un suelo a su medida | corto | Tres alpacas comen y beben, pero algo falta: tocar el corral dice qué. Con pasto llega la cuarta y piden más comida. | 4 alpacas felices · gasta $480 o menos · foto de cerca de una alpaca feliz |
| 3 | Les falta espacio | corto | Mover el mapa, agrandar con las flechas, deshacer. Practica dar de comer en la mano. | 4 ovejas felices · gasta $90 o menos · dales de comer en la mano 4 veces |
| 4 | Abrir las puertas | corto | La gente entra por el camino, paga y les da alimento a tus animales. Más animales felices traen más gente. | un camino a los dos corrales · las familias dan de comer 8 veces · 40 visitantes a la vez |
| 5 | Tu propio corral | medio | Quitar lo que estorba y dibujar un corral desde cero, donde la gente pueda verlo. | 3 cerdos felices · gasta $950 o menos · la gente llega hasta los cerdos |

## Mundo 2 · El zoo (6–10) · tutorial avanzado y primer nivel complejo

Pradera con más vida. Cada nivel suma un sistema.

| # | Nivel | Duración | Por qué | Estrellas |
|---|---|---|---|---|
| 6 | Cada uno en su casa | medio | Dos especies que no conviven: una tiene corral, la otra no. Los tímidos piden escondite y lo bello atrae gente. | 2 burros y 2 ciervos felices · un escondite para los ciervos · belleza 75 con 3 adornos distintos |
| 7 | El lobo | medio | Un lobo se metió con los caballos y no queda lugar: se compra terreno, se dibuja un corral y se lo muda. El lobo no come de la mano. | 2 lobos felices, sin asustar a los caballos · gasta $1.450 o menos · foto de cerca de un lobo feliz |
| 8 | La laguna | medio | Se rompió la tubería: el agua se pinta o se toma de la laguna. Y las cabras quieren subir. | 4 cabras y 2 burros felices · un corral que bebe de la laguna · una cabra feliz en lo más alto |
| 9 | Día de visitas | medio | La gente opina: sed, hambre, baños. Después eliges cuánto vale entrar. | comida, bebidas y baños · 45 visitantes a la vez · 70% de visitantes contentos |
| 10 | **Nivel complejo: El gran domingo** | largo | Todo se vacía a la vez: se contrata ayuda y desde ahí el zoo es tuyo, con lluvia, fugas y dos lobos sin casa. | 9 animales felices de 3 especies · un cuidador y un limpiador · 45 visitantes a la vez |

## Mundo 3 · El desierto (11–15) · el agua no alcanza

Arena por todos lados, calor siempre. **El pozo da para pocos bebederos** y no siempre se puede pintar agua. Los animales del desierto toman menos: un bebedero alcanza para 12 camellos o 6 cabras o zorros, pero para 3 burros.

| # | Nivel | Duración | Por qué | Estrellas |
|---|---|---|---|---|
| 11 | El pozo | corto | Dos camellos ya están y el tercero entra: la primera estrella es fácil. Para que estén cómodos hay que agrandar, o mudarlos junto al pozo y dejar el bebedero viejo para las cabras. | 3 camellos felices · gasta $1.150 o menos · foto de cerca de un camello feliz |
| 12 | Cabras al sol | medio | Los camellos ocupan casi todo: achicarlos devuelve plata y da sitio a las cabras, dejarlos anchos las manda a la franja del risco, que ya tiene sombra. | 4 cabras y 3 camellos felices · gasta $1.350 o menos · belleza 30 |
| 13 | Sed | medio | El risco da sombra gratis y dos fuentes secas tapan su pie: venderlas da plata y sombra, dejarlas trae más gente y obliga a comprar sombrillas. | 8 animales felices · gasta $3.250 o menos · foto de cerca de un zorro feliz |
| 14 | El oasis | largo | Tres corrales viejos y una laguna que toca uno solo: ese bebe gratis, para los otros hay dos casillas de agua. | 2 camellos, 3 cabras y 2 zorros felices · belleza 40 · las familias dan 8 puñados |
| 15 | **Nivel complejo: La gran sequía** | largo | La laguna da de beber al corral que la toca. O llegan los camellos agrandando el suyo, o la orilla es para las cabras. | 12 animales felices · las familias dan 20 puñados · 64 visitantes a la vez |

## Mundo 4 · La sabana (16–20) · espacio y cazadores

Pasto seco y amarillo. Manadas que piden mucho lugar, árboles para las jirafas y leones que hay que separar.

León y tigre piden el doble del mínimo real (28/12): con la norma sola, una pareja entraba en 6 cuadraditos y una manada de cebras pedía 14, y se leía como un error. La ficha muestra los dos números.

| # | Nivel | Duración | Por qué | Estrellas |
|---|---|---|---|---|
| 16 | La manada | medio | Un río parte el terreno: todas en la orilla grande, que sale más y las tiene mejor, o las gacelas del otro lado del puente. | 5 cebras y 3 gacelas felices · gasta $3.450 o menos · dale tú una zanahoria a 2 especies |
| 17 | Cuellos largos | medio | El corral está en un claro del bosque, rodeado de flores: agrandarlo sale menos y las pierde, hacer otros dos contra los árboles las conserva. | 3 cebras, 3 jirafas y 3 ñus felices · gasta $5.200 o menos · belleza 55 |
| 18 | Más terreno | largo | Los elefantes no entran: comprar lotes es caro y simple, juntar corrales es barato y hay que pensarlo. | 2 elefantes felices · gasta $4.700 o menos · foto de cerca de un elefante feliz |
| 19 | El cazador | medio | Una charca toca el corral vacío: ahí beben gratis leones o cebras. Las cebras mudadas quedan sin lugar para las gacelas. | 2 leones felices, sin asustar a las cebras · gasta $3.000 o menos · 30 visitantes a la vez |
| 20 | **Nivel complejo: El rey de la sabana** | largo | Hace calor y la roca da sombra gratis a quien la toca: jirafas junto a la roca, o una granja barata que paga sombrillas. | 12 animales felices de 4 especies · las familias dan 25 puñados · 70 visitantes a la vez |

## Mundo 5 · El río (21–25) · agua de sobra

Verde húmedo y lluvias seguidas. El agua sobra, pero los animales que nadan son caros y la lluvia espanta a la gente.

| # | Nivel | Duración | Por qué | Estrellas |
|---|---|---|---|---|
| 21 | Hipopótamos | corto | Animales que viven en el agua: el 40 % del corral tiene que ser laguna. | 2 hipopótamos felices · gasta $2.600 o menos · belleza 55 |
| 22 | Temporada de lluvias | medio | Con lluvia viene la mitad de la gente: hay que hacer un zoo que valga la pena igual. | 38 visitantes a la vez · belleza 60 · comida, bebidas y baños |
| 23 | El oso | medio | Un animal caro y grande: 750 m² con agua para nadar. | un oso feliz · gasta $2.000 o menos · foto de cerca de un oso pardo feliz |
| 24 | El tigre | medio | El tigre nada y se escapa: junto al río bebe gratis y hay que cruzar el puente, de este lado tiene árboles y necesita bebedero. | un tigre feliz · gasta $1.750 o menos · belleza 45 |
| 25 | **Nivel complejo: El gran río** | largo | Cuatro especies de agua, lluvias seguidas y fugas, con la plata justa. | 2 hipopótamos, un oso, un tigre y 2 elefantes felices · las familias dan 15 puñados · 34 visitantes a la vez |

## Mundo 6 · Las estrellas (26–30) · fama

Selva y bambú. Animales famosos, exigentes y caros; la gente paga entrada y opina.

| # | Nivel | Duración | Por qué | Estrellas |
|---|---|---|---|---|
| 26 | Los babuinos | corto | Inquietos: viven aparte, necesitan juguetes y se escapan. | 4 babuinos felices · gasta $2.150 o menos · belleza 45 |
| 27 | El rinoceronte | medio | Grande, caro y de tierra: el error sale caro. | un rinoceronte feliz · gasta $2.000 o menos · las familias dan 6 puñados |
| 28 | Lo que dice la gente | medio | La entrada y las opiniones: un zoo lindo cobra más. | 70% de visitantes contentos · 8 familias pagan $20 · 52 visitantes a la vez |
| 29 | El ciervo real | largo | Un animal estrella exigente: corral solo, pasto, juguete y un zoo lindo. | el ciervo real feliz · belleza 70 · foto de cerca de un ciervo real feliz |
| 30 | **Nivel complejo: El panda** | muy largo | Todo el juego: un panda 10/10, un zoo grande y feliz, todos los eventos. | panda con nota 10: pasto, 12 casillas y 4 árboles · 20 animales felices · 130 visitantes a la vez |

## Mundo 7 · El pantano (31–35) · agua de sobra

Estero y lagunas. Animales que nadan y otros que no pueden mojarse.

| # | Nivel | Duración | Por qué | Estrellas |
|---|---|---|---|---|
| 31 | Los carpinchos | corto | Entrada al pantano: un grupo que vive medio en el agua. | 4 capibaras felices · gasta $1.800 o menos · belleza 40 |
| 32 | Patas en el agua | medio | El ciervo de los pantanos comparte el estero con los carpinchos. | 3 ciervos de los pantanos felices · un escondite para los ciervos de los pantanos · 32 visitantes a la vez |
| 33 | El tapir | medio | Tímido y nadador: un corral completo para un solo animal. | tapir con nota 10: 17 casillas, agua, tierra y 2 árboles · gasta $1.450 o menos · foto de cerca de un tapir feliz |
| 34 | Los que no se mojan | medio | Las cabras quieren piso seco en un mundo inundado, con pocos bebederos. | 4 cabras y 4 capibaras felices · las familias dan 10 puñados · belleza 50 |
| 35 | **Nivel complejo: El gran estero** | largo | Cuatro especies de agua, felices a la vez. | 4 capibaras, 3 ciervos, un tapir y 2 hipopótamos felices · las familias dan 20 puñados · 62 visitantes a la vez |

## Mundo 8 · El polo (36–40) · frío

Nieve y pinos. Animales que sufren el calor.

| # | Nivel | Duración | Por qué | Estrellas |
|---|---|---|---|---|
| 36 | Los renos | corto | Manada del frío: pasto y roca. | 4 renos felices · gasta $2.850 o menos · belleza 45 |
| 37 | La manada y los lobos | medio | Cazadores y presas: los lobos lejos de los renos. | 2 lobos felices, sin asustar a los renos · las familias dan 8 puñados · 30 visitantes a la vez |
| 38 | El oso polar | medio | Grande y caro: agua fría y roca. | oso polar con nota 10: 30 casillas, agua y roca · gasta $3.400 o menos · foto de cerca de un oso polar feliz |
| 39 | Ola de calor | largo | El calor llega al polo: sombra y agua para los que la sufren. | 4 renos y un oso polar felices con calor · un puñado de tu mano · gasta $700 o menos |
| 40 | **Nivel complejo: La expedición** | muy largo | Un zoo del frío entero, con cazadores y presas. | un oso polar, 4 renos, 2 lobos y 3 bisontes felices · las familias dan 15 puñados · 66 visitantes a la vez |

## Mundo 9 · La selva (41–45) · calor y escapes

Árboles altos, calor siempre y escapes seguidos.

| # | Nivel | Duración | Por qué | Estrellas |
|---|---|---|---|---|
| 41 | El jaguar | corto | Felino que nada: agua y sombra. | un jaguar feliz · gasta $1.850 o menos · belleza 50 |
| 42 | Los gorilas | medio | Familia aparte, con árboles y juguetes. | 3 gorilas felices · gasta $5.750 o menos · foto de cerca de un gorila feliz |
| 43 | Escapistas | medio | Escapes muy seguidos: los animales contentos se escapan menos. | 5 babuinos felices · foto de cerca de un babuino feliz · 33 visitantes a la vez |
| 44 | La sombra de la selva | medio | El tigre caza tapires: dos corrales, sombra y agua. | un tigre y un tapir felices · gasta $2.950 o menos · belleza 60 |
| 45 | **Nivel complejo: Corazón de la selva** | muy largo | Cinco especies que no conviven, con calor y escapes. | un jaguar, un tigre, 3 gorilas, un tapir y 4 babuinos felices · las familias dan 20 puñados · 62 visitantes a la vez |

## Mundo 10 · El gran zoo (46–50) · todo junto

Fuentes, bancos y gente. Fama, servicios y muchas especies.

| # | Nivel | Duración | Por qué | Estrellas |
|---|---|---|---|---|
| 46 | Todos los mundos | medio | Elegir qué especies entran en el terreno. | 6 especies felices · gasta $5.000 o menos · belleza 60 |
| 47 | La entrada cara | medio | Cobrar más sin que la gente salga enojada. | 10 familias pagan $30 · 80% de visitantes contentos · 55 visitantes a la vez |
| 48 | Fin de semana largo | medio | Mucha gente: los servicios tienen que dar abasto. | 75% de visitantes contentos · belleza 70 · 48 visitantes a la vez |
| 49 | La gran apertura | largo | Un zoo lindo y lleno. | 20 animales felices · belleza 85 · 145 visitantes a la vez |
| 50 | **Nivel complejo: El zoo más grande** | muy largo | Todo el juego a la vez. | 10 especies felices · 75% de visitantes contentos · 190 visitantes a la vez |

Animales nuevos para estos mundos (23/12): carpincho, tapir y jaguar son procedurales; el ciervo de los pantanos y el reno usan el modelo del ciervo real, con otro color. En el modo libre no se compran: llegan sólo por canje con otros zoos, desde Zoo de barrio (carpincho), Zoo municipal (ciervo de los pantanos), Zoo regional (reno), Gran zoo (tapir) y Zoo famoso (jaguar). Aves y reptiles llegaron después, en el mundo 11.

## Mundo 11 · Las islas (51–55) · sangre fría y aves que no vuelan

Islas de arena y roca con un faro. Seis especies con cuerpos nuevos: tres reptiles de patas abiertas y cola larga, y tres aves que caminan en dos patas.

| # | Nivel | Duración | Por qué | Estrellas |
|---|---|---|---|---|
| 51 | La tortuga centenaria | corto | Presenta las islas con un animal lento y fácil. | 3 tortugas gigantes felices · gasta $3.100 o menos · un puñado de tu mano |
| 52 | Patas largas | medio | Una bandada de 6 con laguna y un corral grande para correr. | 6 flamencos y 2 avestruces felices · gasta $6.200 o menos · foto de cerca de un flamenco feliz |
| 53 | La colonia | medio | Pingüinos con calor: agua, rocas y sombra. | 4 pingüinos felices · 2 animales de paseo a la vez · 26 visitantes a la vez |
| 54 | Sol y escamas | medio | Dos cazadores, cada uno en su corral y lejos de las tortugas. | un cocodrilo y un dragón de Komodo felices · gasta $4.150 o menos · belleza 50 |
| 55 | **Nivel complejo: El faro** | muy largo | Las seis especies a la vez, con calor y escapes. | 3 tortugas, 6 flamencos, 2 avestruces, 4 pingüinos, un cocodrilo y un Komodo felices · las familias dan 20 puñados · 88 visitantes a la vez |

El mínimo del avestruz sale del Gutachten alemán de ratites (1000 m² para hasta 3, más 200 por animal). Los de los reptiles, el flamenco y el pingüino son valores de juego sin norma verificada, y la ficha lo dice. En el modo libre las seis especies llegan sólo por canje.

## Mundo 12 · La noche (56–60) · el zoo abre con la luna

Siempre es de noche. La gente sólo camina tranquila donde hay luz: cada farol ilumina 3 cuadraditos para cada lado, y con el camino a oscuras viene el 40% de la gente. Con todo iluminado viene un 10% más que de día. Dos animales nuevos, el panda rojo y el koala, viven aparte de los demás.

| # | Nivel | Duración | Por qué | Estrellas |
|---|---|---|---|---|
| 56 | Luna llena | corto | Enseña la luz con un camino solo y los mapaches. | 3 mapaches felices · 80% iluminado sin molestar a nadie · foto de cerca de un mapache feliz |
| 57 | El panda rojo | medio | Un animal caro, tímido y trepador, sin olvidarse de los faroles. | 2 pandas rojos felices · gasta $2.700 o menos · belleza 60 |
| 58 | La siesta del koala | medio | Dos especies que viven aparte y hambre de noche. | 3 koalas y 3 mapaches felices · foto de cerca de un koala feliz · 44 visitantes a la vez |
| 59 | Noche de faroles | medio | La gente manda: luz en todo el camino y servicios. | 5 lémures felices · 95% iluminado sin molestar a nadie · 75% de visitantes contentos |
| 60 | **Nivel complejo: La gran noche** | muy largo | Seis especies nocturnas, cada una en su corral. | 3 mapaches, 2 pandas rojos, 3 koalas, 5 lémures, 2 zorros y 3 lobos felices · 95% iluminado sin molestar a nadie · 140 visitantes a la vez |

Los mínimos del panda rojo y del koala son valores de juego sin norma verificada, y la ficha lo dice.

## Mundo 13 · La montaña (61–65) · se construye para arriba

Hay poco terreno. A los animales que trepan, levantarles el piso les suma lugar: cada 3 escalones valen un cuadradito más. Lo que llega al tercer escalón tiene nieve. Dos animales nuevos, el íbice y el leopardo de las nieves, piden además una altura mínima en el corral.

| # | Nivel | Duración | Por qué | Estrellas |
|---|---|---|---|---|
| 61 | Hacia arriba | corto | La montaña ya trae escalones: llevar el corral a la roca alta, o levantar el suelo donde está. | 15 escalones en el corral de los íbices · 3 íbices felices · foto de cerca de un íbice feliz |
| 62 | El dueño de la cima | medio | Una sola cima y ya tiene dueño: mudar a los íbices o construir otra para el leopardo. | el leopardo, cómodo y más alto que nadie · 3 íbices felices · belleza 50 |
| 63 | Vecinos apretados | medio | Tres corrales encerrados entre roca: subir, o quitar los árboles y perder belleza. | 3 alpacas, 3 llamas y 5 cabras felices · gasta $500 o menos · belleza 90 |
| 64 | El mirador | medio | Uno quiere que no lo miren y los otros que sí. Un borde de 2 escalones tapa las miradas desde el camino. | el leopardo feliz, sin que lo miren · los íbices con nota 9, a la vista de todos · 75% de visitantes contentos |
| 65 | **Nivel complejo: La cumbre** | muy largo | Seis especies y un camino hasta el mirador, entre los picos, con bancos para que Rosa descanse. | 3 íbices, 1 leopardo de las nieves, 3 alpacas, 5 cabras, 1 puma y 2 pandas rojos felices · rosa llega al mirador sin cansarse · 120 visitantes a la vez |

Desde el 01/01 los niveles pueden traer altura propia (`relief`): un corral que la cubre la recibe gratis, los caminos no pasan por ahí y al mover el corral la montaña se queda. En el 64 (`ledge`) un borde de 2 escalones o más corta las miradas. En el 65 (`summit`) el camino llega al mirador con un banco cada 6 casillas. Todo vive en `look-test/mountain-rules.js`.

La regla vive en `look-test/height-rules.js` y vale en todo el juego, sólo si **todos** los animales del corral trepan. Los mínimos del íbice salen de la norma de la cabra montés y los del leopardo de las nieves de la de felinos grandes, y la ficha lo dice.

## Mundo 14 · El refugio (66–70) · lo que sobra molesta

| # | Nivel | Duración | Por qué | Estrellas |
|---|---|---|---|---|
| 66 | Hecho una bola | corto | No falta nada, sobra ruido: quitar el paseo o mudar el corral, sin quedarse sin visitas. | pangolines cómodos: tierra, pasto, un arbusto, silencio y 5 casillas · gasta $300 o menos · 20 visitantes a la vez |
| 67 | El caballo rayado | medio | Que aprendan a vivir solos: árboles y agua del suelo, y después quitar el comedero. | 2 okapis felices sin comedero ni bebedero · gasta $350 o menos · foto de cerca de un okapi feliz |
| 68 | El lince vuelve | medio | Dejarlos solos: sin que nadie los mire, dos linces con nota 10 tienen una cría. | 4 conejos felices · una cría de lince ibérico · nadie mira a los linces |
| 69 | Silencio, por favor | medio | Se gana quitando: caminos y puestos de más, sin dejar a la gente sin servicios ni paso. | 6 animales con nota 9 o más · 75% de visitantes contentos · 40 visitantes a la vez |
| 70 | **Nivel complejo: La nueva vida** | muy largo | Tres familias tienen crías, las conoce la gente y después se les abre la puerta. Quedan los dos caballos de Rosa. | crías de okapi, pangolín y lince ibérico · 60 visitantes a la vez · abre la puerta a las 3 familias |

## La guía que enseña (29/12)

Los niveles 1 a 10 enseñan jugando: una línea corta, una mano que señala el botón o la casilla de verdad, y las casillas que tocan encendidas. No hay carteles que tapen el zoo ni pasos que lo congelen.

- **La mano sigue el menú real.** Señala el botón más hondo que se ve: la categoría, después la herramienta, después la casilla, después Confirmar. Si hay algo abierto encima, señala cómo cerrarlo. Si no alcanza el dinero, no señala Confirmar.
- **Nunca atrapa.** "Ya lo sé" salta un paso. Las demás herramientas se ven apagadas y abren con un segundo toque.
- **Lo importante vuelve.** Un paso con `keep` reaparece si se deshace lo que pedía, por ejemplo al vender el bebedero.
- **Después de 20 segundos** aparece en celular un atajo que pone la herramienta en la mano.
- **Movimiento reducido:** la mano queda quieta en su lugar.

| Nivel | Lo que se aprende |
|---|---|
| 1 | poner agua y comida, pintar, recorrer a pie, dar de comer en la mano, traer un animal |
| 2 | tocar un corral, leer qué falta, resolverlo desde ahí, sacar una foto |
| 3 | mover y acercar el mapa, agrandar, deshacer |
| 4 | caminos, visitantes, velocidad, puesto de alimento, la gente alimenta a los animales, comida |
| 5 | quitar, dibujar un corral, poblarlo |
| 6 | separar especies, esconder a los tímidos, belleza con adornos distintos |
| 7 | comprar terreno, mudar animales, cazadores y presas |
| 8 | beber de la laguna, pintar agua, subir el suelo |
| 9 | qué dice la gente, los tres servicios, el precio de la entrada |
| 10 | cuidador, limpiador y sumar una especie de cero |

**Lecciones.** Lo que se estrena más adelante usa el mismo mecanismo (`content/lessons.js`) y sale una sola vez por jugador: la nota y los juguetes (20), la primera fuga (los demás eventos ya se explican en su carta), el pozo (11), la sombra (12), las lagunas (14), la manada (16), las hojas (17), los nadadores (21), el solitario (23), la entrada (28), la noche (56), el relieve (61, 62, 63), el borde que tapa (64), la subida con bancos (65), el silencio (66), comer hojas (67), las crías (68), quitar (69) y abrir la puerta (70). Quien ya pasó ese nivel no la ve.

**Partidas viejas.** Un nivel rehecho lleva `rev`. Una partida a medias con otra `rev` empieza de nuevo; las estrellas ganadas no bajan nunca.

**En el código.** `guide-steps.js` decide el paso, el camino del menú y la casilla, sin tocar la pantalla (`tools/guide-steps.test.mjs`); `guide.js` lo muestra; `guide-cells.js` enciende las casillas; `ui/kit/pointer.js` es la mano. Un paso nuevo se escribe en `content/levels.js` o `content/lessons.js`: `t` (hasta 28 letras, dice el porqué y no repite el botón), `tool` o `point`, dónde (`pen`, `box`, `cells`, `legs`) y `done`.

`tools/robot/sofi.cjs` juega como alguien que nunca lo vio: sigue la mano y no toca "Ya lo sé".

## Las metas se hacen, no se esperan (25/12)

Guido: "que el objetivo no sea esperar x tiempo, es aburrido eso, tiene que ser hacer algo". Se fueron "juntá $X" y "todos felices X h seguidas" de todos los niveles. Las estrellas ahora salen de una acción:

- **Cómodos:** el corral de esa especie en 8/10. El texto nombra el piso, las plantas y los cuadraditos, y sale solo de los datos del animal.
- **Foto de cerca:** entrar a la cámara, acercarse a un animal feliz y sacarla. La cámara late cuando falta esa estrella.
- **Mantener los corrales** (`upkeep`, sólo en los niveles complejos desde el 30): cada cuadradito de corral cuesta por segundo, de 0,05 a 0,40 según el nivel complejo. El cartel del nivel complejo lo avisa y el costo aparece en el detalle de la plata.
- **Qué cuenta como camino:** sólo el que sale de la entrada. Uno que termina en otro borde del terreno no trae gente.
- **Visitantes a la vez:** crece con animales felices, belleza, luz de noche y precio de entrada.
- **N animales con 7/10 o más:** la de los niveles complejos.
- **Gente:** servicios, caminos y opiniones.

`tools/levels-ease.test.mjs` falla si una meta se cumple sólo porque pasó el tiempo o entró plata.

Dos robots juegan en el navegador hasta sacar las tres estrellas (`tools/robot/`):

- `play.cjs` arma todo de una y atiende solo. Prueba que cada nivel se puede ganar. Termina antes del primer evento, así que no prueba los eventos.
- `person.cjs` hace una cosa por vez, tarda, se equivoca, contrata recién cuando ve el problema y vive los eventos y las fugas. Mide cuánto dura un nivel y cuánta plata sobra. `SKILL=novato` va más lento.

## El camino de entrada (25/12)

Los niveles que arrancan con camino tienen uno solo: dos baldosas de ancho, centrado en el arco y del mismo material que la vereda de afuera. Lo pone `avenue()` en `look-test/content/levels.js`. Los corrales iniciales van pegados a ese camino.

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
- Los trepadores (la lista está en `CLIMBERS`, `look-test/height-rules.js`) suben cualquier escalón, y cada 3 escalones les valen un cuadradito más de corral. Con dos o más baldosas altas en el corral cuentan como un objeto favorito (+15% de plata), y si su hábitat ideal es roca, una baldosa alta les vale como roca. Los demás animales sólo suben o bajan de a un escalón.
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

| Intentos | Ayuda | Plata al arrancar | Presupuesto | Meta de visitantes | Eventos |
|---|---|---|---|---|---|
| 1–2 | ninguna | igual | igual | igual | igual |
| 3–4 | paso 1 | +15% | +10% | −15% | 40% más espaciados |
| 5 o más | paso 2 | +30% | +20% | −30% | 80% más espaciados |

Los textos de las metas no cambian: el jugador ve "Gastá hasta $X" y "Y visitantes a la vez", y la barra de progreso se llena antes. El contador vive en `prog.tries` y se borra con los cambios de versión de niveles. Se prueba en `tools/levels-ease.test.mjs`.

## Terreno, llegada de animales y paquetes (28/12)

- **El nivel 18 enseña a comprar terreno.** `landGuide: true` en el nivel enciende una guía que avanza con lo que hace el jugador: abrir Terreno, tocar un cartel, Comprar, sumar otro lote pegado, dibujar el corral. Sale de `landStep()` y termina cuando hay un corral donde entra lo que pide la primera meta.
- **Si el animal pedido no entra en ningún hueco libre,** la ayuda de la meta manda a comprar terreno en todos los niveles que venden lotes (`landFor`, con `fitsRect` en `land.js`).
- **Los animales no caen del cielo.** Crecen apoyados en el piso (`growing` en `arrivals.js`). Los objetos y la decoración siguen cayendo.
- **Ensayo antes de jugar.** `rehearse()` dibuja fuera de cámara lo que el nivel puede usar por primera vez, así la placa de video no lo prepara en medio de un toque.
- **Paquetes.** Viven en `content/packs.js`: objetos, cerco, toldos, entrada y sombreros de cada uno. Sumar un paquete es agregar una entrada ahí, sus modelos en `pack-props.js` y su sombrero en `HATS` (`people.js`).

## Niveles en partes e historia

Desde el nivel 11, al juntar las estrellas de una parte la historia sigue y el nivel pide algo más.

- Las partes viven en `look-test/content/stages.js`: qué animales llegan, cuáles se van, qué herramientas se suman y cuánta plata trae.
- Una parte también puede pedir una meta propia (`goal`, con los creadores de `look-test/content/goals.js`): 14 pide 2 camellos con 9/10, 17 una foto nueva de una jirafa y 18 caballos y burros con 8/10.
- Del 11 al 20 cada nivel tiene dos respuestas que ganan las tres estrellas: `tools/robot/builds.js` y `tools/robot/other-way.js` (se corre con `PLAN=b`).
- Una parte nunca pide sacar un animal que una estrella necesita, y lo gastado antes no cuenta para el tope de la parte nueva.
- La historia vive en `look-test/content/story.js`: quién la cuenta, por qué te pide ayuda y qué es lo difícil. Lo difícil tiene que ser lo mismo que hace difícil al nivel.
- Los retratos salen de los personajes del juego con `tools/cast.cjs`.

## Gente contenta

`look-test/mood-share.js` compara lo que la gente disfruta con sus quejas. Si no hay quejas, un zoo cuidado llega a la meta. Toda queja tiene que decir cómo se arregla.

## El refugio: silencio y crías (niveles 66 a 70)

- **Silencio.** Okapi, pangolín y lince llevan `calm: true` en el catálogo. Un lado del corral tiene ruido si lo toca un camino o si hay un puesto a dos cuadraditos o menos. Con tres lados callados están tranquilos. La regla vive en `look-test/calm-rules.js`.
- **Cómo se ve.** Con el corral abierto, o con caminos, puestos o Quitar en la mano, los lados con ruido se pintan de rojo y los callados de verde.
- **Crías.** Nacen solas cuando hay dos adultos en el mismo corral con 10/10. Una por especie y por nivel, en niveles, no en Mi zoo.
- **Comer del bosque (67).** Con `wild: 2`, dos árboles en el corral valen un comedero, y el bosque o la laguna pegados también ayudan.
- **Abrir la puerta (70).** Con `release`, una familia que ya tuvo su cría muestra "Abrir la puerta" en su corral, sale caminando y no vuelve. Las estrellas ganadas quedan.
- **Lo difícil.** La gente necesita caminos y puestos, y estos animales no los quieren cerca. El 69 no deja mover corrales: se gana sacando ruido sin cortar el paso.
- **Robot.** `tools/robot/play.cjs` elige lugares callados, saca los puestos y caminos que molestan y revisa que la gente siga llegando a todos los corrales.
- **Cuadraditos.** Los tamaños de estas tres especies son valores de juego, sin norma verificada (`juego`).

## La huerta: isla especial (dos niveles)

- **Dónde está.** Entre El zoo y El desierto. Se abre al terminar el 10 y es opcional: el 11 no la espera. Sus niveles se llaman Huerta 1 y Huerta 2, van al final de la lista (`after` y `place` en `levels.js`) y no corren los números de los demás.
- **El orden.** `look-test/level-path.js` dice qué nivel viene antes, cuál sigue y qué número se muestra. Nada más debe sumar o restar uno al número de nivel.
- **Huerta 1, Una bolsa de alimento.** Hay un solo puesto (`oneStand`) y quien compra ahí le da al corral con hambre más cercano por el camino; si el camino pasa entre dos, gana el que toca el puesto. Un arco de bolitas muestra a quién alimenta. Empieza pegado a las ovejas y a los burros del fondo no les llega nada. Poner el puesto en otro lado lo mueve gratis, y al ponerlo dice quién come desde ahí. El lobo no come de la mano. En la tercera parte hay que alimentar a cuatro especies con ese mismo puesto: se mueve, o se juntan especies en un corral.
- **Huerta 2, Salir a pasear.** Los que salen van derecho a las lechugas de Rosa (terreno fijo `huerta`) y se las comen; vuelven a crecer. Hay dos maneras de cuidarlas: tapar los bordes con arbustos, o usar los corrales como pared. Salen hasta 3 por especie, así que para tener 4 de paseo hacen falta dos. Rosa espera junto a su huerta. En la segunda parte se sale a caminar, los que pasean te siguen en fila por donde pisaste y hay que llevarle tres: la ronda alrededor de Rosa es el final de la isla. Las flechas del paseo llevan a los que faltan y, con tres, a Rosa.
- **Las reglas** están en `look-test/orchard-rules.js` (corral más cercano, lugares del puesto, huecos de la huerta, la fila, la ronda, el lugar de Rosa) con su prueba; las plantas, en `orchard-scene.js`; Rosa, en `orchard-keeper.js`; el arco, en `feed-arc.js`.
- **Metas nuevas** en `content/goals.js`: puñados dados (`feeding`, con `sp` para una sola especie), dadas por el jugador (`hand`), animales de paseo a la vez (`strolling`), huerta sin huecos (`orchard`), caminar con animales detrás (`parade`) y llevárselos a Rosa (`brought`).
- **En los demás niveles** se puede dar de comer siempre y dejar salir desde el 6. El aviso de paseo no aparece en la isla, porque ahí lo enseña el nivel.
