# Guía de textos de Zoorito

Español neutro de Latinoamérica, que también suene natural en España. Alcance: lo que lee el jugador. El catálogo interno (`system.html`) sigue las mismas palabras.

La controlan tres pruebas: `tools/neutral-spanish.test.mjs` (voseo y palabras de la tabla 4.2), `tools/help-lines.test.mjs` (cada línea del cartel de ayuda en los 70 niveles) y `tools/text-limits.test.mjs` (historias, datos, cartas y objetos). Con `LISTA=1 node tools/help-lines.test.mjs` se ven todas las líneas del cartel.

## 1. La voz
- **Tú, siempre.** Toca, elige, tienes, puedes. Nunca vos ni usted. Al grupo, *ustedes* o una frase sin persona.
- **El juego habla corto y en presente.** El texto dice qué pasa y el botón, qué hacer: «Falta dónde comer» y «Poner puesto».
- **Los personajes cuentan; el juego explica.** El globo del personaje no dice reglas ni botones. El dato no cuenta historias.
- **Una idea por texto.** Si hay dos, la segunda va en otro paso o se borra.
- **Primero borra, después reescribe.** Ningún texto explica lo que ya dicen un ícono, un número o un botón.
- **Humor por un detalle, no por un chiste.** «Se lavó la cara y se escondió otra vez».
- **Sin regaños ni festejos vacíos.** Ni «Ojo:», ni «¡Genial!», ni «planea antes de gastar» en cada nivel.
- **Un personaje no suena a su país.** Cambia lo que mira cada uno, no su dialecto.

### La historia de un nivel
1. **Pide:** quién necesita algo y por qué ahora. Dos frases.
2. **Dato:** la única dificultad de este nivel. Sin «Nivel complejo» (ya está en la insignia) y sin «Llegaste al polo» (ya está en el mapa).
3. **Partes:** lo que acaba de cambiar y qué hay que hacer.
4. **Cierre:** la consecuencia, vista por el personaje. El quinto nivel del mundo abre el siguiente.

## 2. Un término por concepto

| Concepto | Se dice | No se usa | Nota |
|---|---|---|---|
| Moneda | **dinero**, `$` | plata, recaudación | En los botones, solo `$` y el número |
| Ganar dinero | **ganar** | recaudar, entrar, dejar plata, dar plata | «Ganas $15 por segundo» |
| Costar | **costar** | salir («sale la mitad») | |
| Moneda de la tienda | **tickets** | | El pase de los visitantes es siempre **entrada** |
| Unidad de espacio | **casilla** | cuadradito, casillero, baldosa, lugar, tramo | Un solo nombre, también en caminos |
| Recinto | **corral** | recinto | |
| Borde del corral | **valla** | cerco | «Cerca» se confunde con *cerca de* |
| Lo que se pinta | **suelo** | piso | En España, *piso* es un apartamento |
| Altura | **escalón**, **subir**, **bajar** | piso para arriba, al ras | «Loma» se queda |
| Puesto de venta | **puesto** | | Comida, bebidas, helados, paraguas |
| Quien paga entrada | **visitante**, en grupo **la gente** | familia, persona, visitas | «Contentos» es solo para la gente |
| Animal que está bien | **feliz** | contento, conforme, bien | «Cómodo» = 8/10 o más |
| Quitar algo construido | **Quitar** | sacar, borrar, eliminar | Coincide con el botón de Construir |
| Animal que se va | **Trasladar** | vender, devolver, sacar | «Devolver» solo para el ciervo real y Nessie |
| Zoo o cuenta | **Eliminar** | borrar | Es lo que no se puede deshacer |
| Traer un animal | **Traer** | comprar, sumar, agregar, poner | |
| Colocar un objeto | **Poner** | sumar, agregar, ubicar | |
| Cambiar de sitio | **Mover** | mudar, llevar | «Corral movido» |
| Tamaño del corral | **Agrandar** / **Reducir** | achicar | |
| Señal sobre el corral | **burbuja** | globito | «Avisos» es solo la campana |
| Que el animal huya | **fuga**, **escaparse** | | |
| Agua pintada | **laguna** | charco, pileta, casilleros de agua | Si se cuenta: «casillas de agua» |
| Agua en objeto | **bebedero** | agua | |
| Terreno en venta | **lote** | | Se entiende en los cuatro países |
| Alumbrado | **farol** | | |
| Capibara | **capibara** | carpincho | La `key` y el archivo no cambian |
| Humedal | **humedal**; el mundo sigue siendo **El pantano** | estero, bañado | *Estero* significa otra cosa en México y Colombia |
| Conformidad de la gente | **contentos** | conforme, satisfecha | |

## 3. Largos máximos
Medidos a 390 px de ancho: 39 letras por línea en el globo y 36 en el dato.

| Superficie | Letras | Líneas | Regla |
|---|---|---|---|
| Botón | 16 | 1 | Verbo y, si hace falta, un sustantivo: «Poner comida» |
| Título del nivel | 21 | 1 | Sin punto |
| Globo del personaje (pide, partes, cierre) | 58 | 2 | Una o dos frases cortas |
| Dato de la tarjeta | 52 | 2 | Una regla, un número |
| «Nuevo: …» en la tarjeta | 60 | 2 | Qué le gusta y una restricción |
| Cartel de ayuda | 28 | 1 | Solo lo que falta. Sin punto y sin repetir palabras del botón |
| Botón del cartel | 16 | 1 | La acción: «Poner puesto» |
| Meta en el cartel | | | Un ícono y su avance: 30/70. La meta completa vive en Metas y en el lector de pantalla |
| Queja de un visitante | 28 | 1 | Sirve igual en el globo y en el cartel |
| Aviso breve | 48 | 2 | Qué pasó. Sin «Listo» delante |
| Ficha de objeto | 50 | 2 | Para quién es o cuánto vale. El precio y el tamaño ya se ven |
| Problema en la ficha del corral | 50 | 2 | Qué le pasa y cuánto falta. La solución es el botón |
| Meta | 45 | 2 | Número primero |
| Visita o propuesta de otro zoo | 26 | 1 | Título corto y una línea de íconos: fama, dinero, plazo |
| Fila con botón | 26 | 1 | «Hay basura en el suelo», no dos líneas para «tirados» |
| Confirmación, detalle | 90 | 2 | Qué se pierde y qué no |
| Carta de evento | 58 | 2 | Qué cambia y por cuánto tiempo |

### Sin palabras solas
- Las frases cortas de varias líneas y los títulos llevan `text-wrap: balance`: `pretty` dejaba una palabra sola en algunos niveles.
- Espacio fijo entre número y unidad: `7&nbsp;casillas`, `10/10`, `$0.80`, `3&nbsp;×&nbsp;3`.
- El CSS no arregla un texto largo. Primero se corta.

### Ortografía y números
- **solo** sin tilde, siempre.
- Comillas « », tres puntos en un carácter (…), y raya solo en diálogos.
- Miles: `toLocaleString("es-AR")`, igual en todo el juego.
- Decimales de dinero: evitarlos. «$0,8 por segundo» pasa a «$8 cada 10 segundos» o se redondea.
- Estaciones y meses no significan lo mismo en los dos hemisferios: no se nombran.

## 4. Palabras argentinas y su reemplazo

### 4.1 Verbos de vos
| Así no | Así sí |  | Así no | Así sí |
|---|---|---|---|---|
| tocá | toca |  | agregá, sumá | agrega, pon |
| traé | trae |  | ponés, dejá | pones, deja |
| elegí | elige |  | volvé, volvés | vuelve, vuelves |
| arrastrá | arrastra |  | juntá | junta |
| mirá | mira |  | llevá | lleva |
| probá | prueba |  | armá | haz |
| poné | pon |  | dibujás, movés | dibujas, mueves |
| tenés | tienes |  | mejorá, arreglá | mejora, resuelve |
| usá | usa |  | mové | mueve |
| dibujá | dibuja |  | mantené | mantén |
| podés | puedes |  | querés, necesitás | quieres, necesitas |
| planeá | planea |  | sos | eres |
| revisá | revisa |  | contratá, despedí | contrata, despide |
| pintá | pinta |  | gastá | gasta |
| comprá, vendé | compra, vende |  | pensá | piensa |
| subí | sube |  | sacá | quita |
| abrí, entrá | abre, entra |  | escuchá, esperá | escucha, espera |
| llegá, pasá | llega, pasa |  | perdés, ganás, pasás | pierdes, ganas, pasas |
| seguí, seguís | sigue, sigues |  | recaudás | ganas |
| hacé, hacés | haz, haces |  | arrancás | empiezas |
| decorá | decora |  | te arrepentís | cambias de idea |

**Con pronombre pegado.** Una búsqueda de tildes no los encuentra, y en tú llevan tilde: tocalo → tócalo · dibujalo → dibújalo · pintale → píntale · separalos → sepáralos · hacele → hazle · hacelo → hazlo · ponelo, ponelos, poneles → ponlo, ponlos, ponles · traelos → tráelos · sumales → tráeles · dejale → déjale · sacale → tómale (foto) · bajala, bajalo → bájala, bájalo · subila → súbela · abrila → ábrela · pausalo → páusalo · contratalo → contrátalo · agrandalo → agrándalo · atrapalo → atrápalo · armale → hazle · miralos → míralos · mejorales → mejórales · mostrales → muéstrales · deciles → diles · decime → dime.

**Uso de «vos» suelto:** vos → tú · con vos → contigo · para vos, de vos → para ti, de ti.

### 4.2 Palabras

| Así no | Así sí | Nota |
|---|---|---|
| plata | dinero |  |
| acá, allá | aquí, allí |  |
| adentro de, afuera de | dentro de, fuera de |  |
| lindo, linda | bonito, bonita |  |
| cuadradito, casillero | casilla |  |
| piso (suelo) | suelo |  |
| cerco | valla |  |
| globito | burbuja |  |
| mudar, mudado | mover, movido |  |
| achicar | reducir |  |
| carpincho | capibara |  |
| estero, bañado | humedal |  |
| la baqueana | guía del pantano |  |
| la intendenta, intendencia | la alcaldesa, alcaldía |  |
| el lanchero, lancha | el barquero, barca |  |
| guardaparque | guardaparques |  |
| guardia de noche | guardia nocturna |  |
| boletería | taquilla |  |
| micro, micros | autobús, autobuses |  |
| chicos | niños; *pequeños* si es tamaño |  |
| ruta | carretera |  |
| monte | selva, bosque |  |
| lapicera | bolígrafo |  |
| cañería | tubería |  |
| canilla | grifo |  |
| pileta | estanque, agua para nadar |  |
| valija | maleta |  |
| nota, tapa (de prensa) | artículo, portada |  |
| diarios | periódicos |  |
| feriado | día de fiesta |  |
| tachos de basura | botes de basura |  |
| cantero de flores | jardinera |  |
| calesita | carrusel |  |
| molinetes | molinillos de viento |  |
| cortaderas | hierba de la pampa |  |
| palo borracho | ceiba |  |
| cerco de estancia | valla de rancho |  |
| galera | sombrero de copa |  |
| bonetes | gorros de fiesta |  |
| torta | pastel |  |
| gorritos, velitas, chiquito | gorros, velas, pequeño | menos diminutivos en general |
| celeste | azul claro |  |
| celular, compu | teléfono, computadora | mejor «otro dispositivo» |
| mail | correo |  |
| tomar (agua) | beber |  |
| capaz que | quizá |  |
| recién | justo cuando, acaba de |  |
| de a uno, de a cinco | uno por uno, en grupos de cinco |  |
| día por medio | cada dos días, a menudo |  |
| a la noche, a la tarde | por la noche, por la tarde |  |
| atrás de | detrás de |  |
| bicho | animal | En Puerto Rico es una grosería |
| ¿Te trabaste? | ¿Necesitas ayuda? |  |
| Dale | Vamos |  |
| Ojo: | *(se borra)* |  |
| Se largó a llover | Empezó a llover |  |
| salen baratos, sale caro | cuestan poco, cuesta caro |  |
| un montón | mucho, muchos |  |
| agarrar | tomar | *Coger* tampoco: es grosería en varios países |

**Se quedan, se entienden en todas partes:** corral, bebedero, sombrilla, pasto, farol, lote, burro, cerdo, puesto, baño, entrada, tickets, Papá Noel.

### 4.3 Frases raras, largas o ambiguas

| Así no | Así sí | Por qué |
|---|---|---|
| **4** animales felices sin asustar a los caballos | **2 lobos** felices, sin asustar a los caballos | El 4 suma a los propios caballos |
| Lo difícil | Clave | Encabeza frases como «La gente paga entrada y opina» |
| Gastá hasta $850 | Gasta $850 o menos | Suena a orden de gastar |
| Con 2 estrellas pasás | Con 2 estrellas pasas |  |
| 12 escalones de piso para arriba | Sube 12 escalones |  |
| Corrales (36 cuadraditos) | Corrales · 36 casillas |  |
| Desde ahora la comida y el agua… *(236 letras)* | Tres pasos: «La comida y el agua ya se gastan.» · «Contrata un cuidador: las repone.» · «Contrata un limpiador: un corral sucio enferma.» | Es el texto más largo del juego |
| …cada uno cobra $0,8 por segundo | En Zoo › Equipo, contrata un cuidador y un limpiador | El sueldo ya se ve en Equipo |
| A los trepadores, cada 3 escalones les valen un cuadradito más de corral | Para los trepadores, 3 escalones valen una casilla |  |
| Saltó el cerco y anda suelto por el zoo. Tocalo antes de que… *(más de 140)* | Tócalo antes de que llegue a la salida, o pagarás una multa |  |
| Creció una fila. Para elegir el lado, arrastrá o tocá una de las flechas. | Una fila más. Con las flechas eliges el lado. |  |
| Laguna lista: es el agua de todo el corral. A diferencia del bebedero… | Laguna lista. Beben todos y nunca se vacía. |  |
| …Tocá su corral y contratá un veterinario: si no, contagia al resto. | Contrata un veterinario antes de que contagie al resto. |  |
| Gastaste más de lo que entró. | Gastaste más de lo que ganaste. |  |
| Este nivel es complejo: pide 9 estrellas de los cuatro anteriores. Tenés 7: volvé a alguno por la tercera. | Necesitas 9 estrellas de los cuatro niveles anteriores. Tienes 7. |  |
| Ya está todo: esperá a que se pongan contentos. | Todo listo. Espera a que estén felices. |  |
| Te faltan $50: los deja la gente que va entrando. | Te faltan $50. Llegarán con los próximos visitantes. |  |
| …Salen de las estrellas, las cartas y Papá Noel. | Se ganan con estrellas, cartas y Papá Noel. |  |
| Tengo 5 · Me faltan 3 | En tu zoo: 5 · Por traer: 3 | Aquí el jugador habla en primera persona; en el resto, el juego le habla de tú |
| Quieren 5 | Pedidos: 5 | No se sabe quién quiere qué |
| Lo devolviste al comité. | Volvió con el comité. |  |
| Terminá en Google | Continúa en la ventana de Google |  |
| Traje lo último que jugaste en otro dispositivo. | Ya tienes lo último que jugaste en otro dispositivo. | ¿Quién es «yo»? |
| Seguir acá | Jugar aquí |  |
| Hay papeles tirados | Hay basura en el suelo | Dejaba «tirados» sola en la segunda línea |
| Tu zoo, a tu ritmo. Arrancás con animales de granja y cada vez que sube tu fama llegan especies nuevas. | Empieza con animales de granja. Con más fama llegan especies nuevas. | De tres líneas a dos |
| Se guarda solo. En Mis zoológicos podés crear otra partida. | Se guarda solo. |  |
| Siempre naranja, como en abril. | Siempre naranja, como en otoño. | En abril es otoño solo en el sur |
| Va afuera o adentro del corral. | *(ícono o una sola vez en la pestaña)* | La misma frase en cada ficha |
| La Sociedad Protectora del Ciervo Real te confía uno, rarísimo. Va a ser… | Te confían un ciervo real. Es exigente. |  |
| En un minuto llega el inspector: todos los animales tienen que estar felices. Si está todo bien, premio. Si no, multa. | En un minuto: todos felices y hay premio. Si no, multa. |  |
| …bailando y explotó en redes: el doble de recaudación por 30 segundos. | Ganas el doble por 30 segundos. |  |
| ¡Genial! | Entendido |  |

## 5. Moldes para las metas

| Así no | Así sí |
|---|---|
| Gastá hasta $N | Gasta $N o menos |
| Foto de cerca: un caballo feliz | Foto de cerca de un caballo feliz |
| Ovejas cómodas: pasto y 11 cuadraditos | Ovejas cómodas: pasto y 11 casillas |
| N animales con 7/10 o más | *(igual)* |
| 70% de la gente contenta | 70% de visitantes contentos |
| Entrada a $20 o más con 60% contentos | Entrada a $20 y 60% contentos |
| 6 especies distintas felices | 6 especies felices |
| Comida, bebidas y baños para la gente | Comida, bebidas y baños |

## 6. Antes de publicar un texto
1. ¿Se entiende en Ciudad de México, Bogotá, Madrid y Buenos Aires?
2. ¿Usa la palabra de la tabla 2?
3. ¿Entra en el largo de la tabla 3, a 390 px?
4. ¿El dato es verdad para las metas de este nivel?
5. ¿Contradice lo que un personaje dijo antes?
