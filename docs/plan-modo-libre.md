# Plan del modo libre: que cada fama traiga algo nuevo

Los pasos 1 a 3 del orden están hechos; del 4 en adelante es plan. Los números marcados (ajustar) salen de un modelo y el robot tiene que confirmarlos.
Un día de juego son 6 minutos. «Escalón» es cada una de las 12 categorías de fama.

## Qué falla hoy, medido

- Pasados unos 20 minutos, el dinero no obliga a elegir. Con una obra por minuto, el modelo da unos $290 mil a los 20 minutos y $900 mil a los 30 (sin contar crías ni cartas). Un grupo de cada especie cuesta $101 mil en total.
- Cada animal feliz trae 5 visitantes, sea gallina o león. Seis gallinas con su corral se pagan en 17 segundos; dos leones, en 78.
- Subir de fama desbloquea tres especies y, a veces, un empleado. No cambia lo que hay que pensar.
- Después del escalón 12 no hay meta, y volver al otro día no trae nada.

## Reglas para todo lo que sigue

- Un escalón trae una sola idea nueva, con un encargo que la enseña. Nada se explica antes de tiempo.
- El encargo se ve en la pantalla de Fama, con su avance y un botón que lleva al lugar.
- Lo que hace falta existe hoy. Si dos avisos se contradicen, gana el encargo y el otro se calla.
- Ningún encargo es esperar, y todos se pueden empezar en menos de un minuto.
- Nunca se pierde un escalón, un animal ni una obra terminada.

## 1. Un encargo por escalón

**Regla:** para subir hace falta la fama de siempre y haber cumplido el encargo del escalón en que estás. Si la fama llega primero, la barra queda llena y espera. El encargo cumplido queda cumplido para siempre.

| Escalón | Sistema que ya existe | Encargo para subir | Lo que lee el jugador |
|---|---|---|---|
| 1 Granjita | Especies, corrales | 3 especies felices a la vez | Ten 3 especies felices |
| 2 Granja escuela | Nacimientos | Una pareja con 8 de 10; la cría nace en el momento | Dale 8 de 10 a una pareja: nacerá una cría |
| 3 Zoo de barrio | Terreno y especies | Una zona: 3 especies felices de la misma tierra, a 6 casillas o menos | Una zona: 3 especies vecinas del bosque |
| 4 Zoo del pueblo | Terreno y árboles | Un bosque: 6 árboles juntos, fuera de los corrales, y un banco | Un bosque de 6 árboles con un banco |
| 5 Zoo municipal | Noche y faroles | Una noche con 70% del camino iluminado (`LIT_ENOUGH`) | Abre de noche con el camino iluminado |
| 6 Parque de fauna | Ruido y especies asustadizas | 2 especies asustadizas felices, lejos del ruido | Busca un lugar callado para 2 especies |
| 7 Zoo regional | Escapes y vallas | «Empezar»: un simulacro de escape, y atraparlo antes de la salida | Simulacro: atrapa al que se escapa |
| 8 Reserva | Cría de especies en peligro | Llevar una pareja a 9 de 10 y empezar su programa (ver 3) | Empieza tu primer programa de cría |
| 9 Gran zoo | Inspección | Nota 8 o más en todos los grupos | Que cada animal llegue a 8 de 10 |
| 10 Zoo nacional | Filas y servicios | Un feriado con el doble de gente y sin filas | Feriado: atiende a todos sin filas |
| 11 Zoo famoso | Altura y nota 10 | 5 especies con 10 de 10 | Logra 5 especies con 10 de 10 |
| 12 Renombre mundial | Refugio | Ver la sección 6 | Prepara la primera vuelta a casa |

Detalles que evitan sorpresas:
- **El encargo siguiente se ve apenas cumples uno**, aunque falte fama: siempre hay algo para hacer. Si todavía no hay 3 especies de una misma tierra, el bosque va antes que la zona.
- **Se ve en la barra de abajo y en Fama.** Un animal que está mal o un corral sin camino van primero.
- **Noche, simulacro y feriado se eligen.** Un botón «Empezar» en Fama los arranca. Fallar no cuesta nada y se repiten cuando quieras.
- **El ruido** queda activo en el modo libre desde el escalón 6, sólo para corrales nuevos. En los ya puestos se avisa y no molesta hasta que los muevas.
- **El escalón 6 usa otra marca.** Hoy el ruido molesta sólo a okapi, pangolín y lince, que llegan por canje más tarde. En modo libre valdría también para las asustadizas (`shy`), como el ciervo.

**Esfuerzo:** L. El encargo es S; ruido y noche en modo libre son M cada uno, porque hoy dependen del nivel (`L.loud`, `L.night`).
**Riesgo para partidas guardadas:** bajo. Los escalones ya alcanzados se dan por cumplidos: `S.asks` arranca en el escalón actual.
**Prueba:** el robot arma cada escalón y comprueba que con la fama llena y sin encargo no sube, y que con el encargo sube una sola vez.

## 2. Visitantes por especie, no por cabeza

**Regla:** en modo libre, los primeros 4 animales felices de cada especie traen entre 5 y 12 visitantes cada uno, según su precio (`pullOf`: gallina 5, león 11); del quinto en adelante, 1. Los que están a medias traen el 40% y después 0. En los niveles no cambia nada.

- Con 4 de cada una, la variedad gana sola: 6 gallinas más dejan de traer 30 visitantes y traen 6.
- En el modelo, a los 30 minutos, repetir gallinas pasa de $853 a $394 por segundo, y sumar especies, de $1.338 a $850.
- La ficha del corral lo dice sólo cuando pasa: «Otra especie traerá más gente».

**Esfuerzo:** S. **Riesgo:** medio. Una partida con cientos de animales ganaría menos de golpe. Se avisa una vez, «Ahora la variedad trae más gente», y durante 5 días de juego se pasa de la cuenta vieja a la nueva.
**Prueba:** comparar el ingreso de 30 gallinas contra 6 especies de 5. Debe ganar la variedad por el doble o más.

### Sólo pagan por lo que ven
**Regla (sólo modo libre):** la gente entra igual sin camino, pero sólo mira, y paga, los corrales a los que llega el camino. Un corral sin camino no trae visitas ni dinero: medido, un zoo entero sin camino queda casi en cero a los 5 días.

- Entra en los mismos 5 días de juego. El primer día un zoo entero sin camino pierde cerca de una quinta parte de sus visitas.
- Se avisa una vez con el botón «Hacer camino», y el corral lo dice en su ficha: «Nadie llega a este corral».
- La entrada mínima y el alimento siguen cubiertos: nadie queda perdiendo dinero por esto.

**Esfuerzo:** S. **Riesgo:** medio, por las partidas sin caminos. Los niveles no cambian.
**Prueba:** los zoos de ejemplo, con todos, la mitad y ningún corral conectado.

## 3. En qué gastar el dinero

### Obras grandes
**Regla:** una por escalón, visible en el mapa, se paga en tres partes y tarda un día de juego. Da una ventaja que cambia cómo se juega.

| Desde | Obra | Precio (ajustar) | Ventaja |
|---|---|---|---|
| 3 | Sendero escuela | $40 mil | Las escuelas avisan dos días antes |
| 5 | Red de faroles | $400 mil | Un farol ilumina el doble |
| 7 | Hospital | $2 millones | Los enfermos no contagian |
| 8 | Centro de cría | $3,5 millones | Dos programas a la vez |
| 10 | Tren del zoo | $10 millones | Los corrales lejanos se visitan igual |
| 12 | Gran refugio | $20 millones | Abre la vuelta a casa |

Texto: «Paga una parte. La obra sigue mientras juegas.»
Con pagos de este tamaño en cada escalón, el modelo gasta la mitad de lo ganado en 5 horas. No alcanza solo: por eso van también los costos por especie y los programas.

**Esfuerzo:** L (seis modelos nuevos). Se puede empezar con dos: sendero y centro de cría. **Riesgo:** ninguno, `S.works` es un dato nuevo.
**Prueba:** el robot juega 3 horas de juego y tiene dinero para como mucho dos obras a la vez en todo momento.

### Programas de cría
**Regla:** desde el escalón 8, eliges una especie en peligro. Hace falta una pareja con nota 9 y pagar 20 veces el precio del animal. Dura 3 días felices y termina en una cría asegurada, 150 de fama y una placa en su ficha. Cada especie se hace una vez; repetirla da la cría y nada de fama.
Texto: «Cuida a la pareja 3 días y nacerá una cría».

**Esfuerzo:** M. **Riesgo:** ninguno. Hace falta marcar las especies en peligro en `animal-catalog.js`, con fuente; esa lista no está verificada todavía.
**Prueba:** un programa interrumpido no se pierde, sigue cuando vuelven a estar felices; no se cobra dos veces.

### Costo por especie
**Regla:** desde el escalón 4, cada especie presente suma 1,25% de su precio por segundo en especialistas, tenga 1 animal o 20.
Tener todas deja de ser gratis y conviene elegir. Se cobra a partir de dos días de juego después de llegar.
Texto en Dinero: «Especialistas», con su monto. Ningún aviso más.

**Esfuerzo:** S. **Riesgo:** medio: una partida grande gasta más de golpe. Entra en 5 días de juego y nunca se lleva más del 10% de lo que queda. Medido en el juego, con todos los corrales conectados: 3 especies, 0%; 12, −9%; 25, −13% del ingreso neto a los 5 días.
**Prueba:** ninguna partida de ejemplo queda perdiendo dinero al actualizar.

## 4. Volver al otro día

**Regla:** cada día real, al entrar, espera una cosa sola. Se elige con la fecha y el escalón, así que es la misma si recargas.

| Día | Qué espera |
|---|---|
| Uno de cada tres | Un animal rescatado que se queda hasta estar en 8 de 10 y vuelve a casa |
| Uno de cada tres | Una foto para sacar: «Hoy: una cebra corriendo» |
| Uno de cada tres | Una visita con un gusto: «Hoy viene quien ama las aves» |

- **No castiga faltar.** No hay racha, ni cuenta regresiva, ni animales con hambre: el zoo se detiene cuando te vas. Lo de hoy no se acumula ni se anuncia como perdido.
- Premio: 15 tickets.

Texto: «Mientras no estabas, llegó alguien».

**Esfuerzo:** M. **Riesgo:** bajo. Si el reloj del aparato va hacia atrás, no se entrega otra.
**Prueba:** misma fecha, misma cosa; un mes sin entrar deja el zoo idéntico, comparando la partida guardada antes y después.

## 5. Informe del día

**Regla:** al terminar cada día de juego, un aviso chico, y el detalle en Dinero si lo tocas. Tres renglones como mucho:
1. Lo que quedó: «Hoy ganaste $12.400».
2. Lo que pasó, o lo mejor: «Lo más visto: las cebras».
3. Una sola cosa por hacer, la más urgente, con su botón: «Los osos tienen calor».

Si no hay nada urgente, el tercero no aparece. Reemplaza al aviso de día de hoy, no se suma.
«Lo más visto» usa el mismo cálculo que la fama, para que nunca diga que cansan los que vienen a ver.

**Esfuerzo:** S. Los niveles ya tienen la mitad (`dayTick`). **Riesgo:** ninguno.
**Prueba:** la suma de los días coincide con el dinero ganado y gastado; nunca hay dos consejos en un informe.

## 6. Después del escalón 12: la vuelta a casa

**Regla:** con el Gran refugio, un grupo con nota 10 y un programa de cría terminado puede volver a su tierra. Se van 2 animales, su región se pinta en un mapa y queda una estatua en el zoo. La meta es pintar las regiones de las 12 especies que elijas.
Se despiden como hoy (`send-off.js`), nunca es obligatorio y el corral queda listo para otra especie.
Texto: «Vuelven a casa. Su lugar queda en el mapa».

**Esfuerzo:** L. **Riesgo:** bajo. Quien ya está en el escalón 12 ve primero la obra.
**Prueba:** el robot completa una vuelta y no puede repetir la misma especie para sumar.

## Orden

1. Informe del día, visitantes por especie y costo por especie. Chicos, y arreglan la base de todo.
2. Encargos de los escalones 1 a 4, que usan reglas ya activas.
3. Volver al otro día.
4. Noche y ruido en modo libre, y encargos 5 a 7.
5. Programas de cría, dos obras y encargos 8 a 11.
6. El resto de las obras y la vuelta a casa.

## Lo que hay que mirar jugando

- Que el escalón 4 llegue antes de la primera hora. Si no, la complejidad aparece tarde.
- Que siempre haya algo útil para hacer en menos de un minuto y otra cosa que tome un día de juego.
- Que nadie lea dos órdenes opuestas: se prueba con una partida que junta encargo, visita y consejo, y se comparan las especies que nombra cada uno.
