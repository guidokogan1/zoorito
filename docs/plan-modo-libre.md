# Plan del modo libre: que cada fama traiga algo nuevo

Están hechos los pasos 1 a 3 del orden, los encargos 5 a 8 y tres obras; el resto es plan. Los números marcados (ajustar) salen de un modelo y el robot tiene que confirmarlos.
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
| 5 Zoo municipal | Servicios | Comida, bebida y baño junto al camino | Comida, bebida y baño para la gente |
| 6 Parque de fauna | Convivencia | 3 especies felices en un mismo corral | 3 especies felices en un mismo corral |
| 7 Zoo regional | Altura | Una loma de 3 escalones en el corral de las cabras | Una loma de 3 escalones para las cabras |
| 8 Reserva | Cámara | Foto de cerca de 3 especies felices | Fotos de 3 especies felices |
| 9 Gran zoo | Inspección | Nota 8 o más en todos los grupos | Que cada animal llegue a 8 de 10 |
| 10 Zoo nacional | Filas y servicios | Un feriado con el doble de gente y sin filas | Feriado: atiende a todos sin filas |
| 11 Zoo famoso | Altura y nota 10 | 5 especies con 10 de 10 | Logra 5 especies con 10 de 10 |
| 12 Renombre mundial | Refugio | Ver la sección 6 | Prepara la primera vuelta a casa |

Detalles que evitan sorpresas:
- **El encargo siguiente se ve apenas cumples uno**, aunque falte fama: siempre hay algo para hacer. Si todavía no hay 3 especies de una misma tierra, el bosque va antes que la zona.
- **Se ve en la barra de abajo y en Fama.** Un animal que está mal o un corral sin camino van primero.
- **Quedaron afuera** la noche con faroles, el ruido y el simulacro de escape: hoy dependen del nivel (`L.night`, `L.loud`) y prenderlos en modo libre cambiaría zoos ya guardados. El programa de cría espera una lista de especies con fuente.
- **Feriado se elige.** Un botón «Empezar» en Fama lo arranca. Fallar no cuesta nada y se repite cuando quieras.

**Esfuerzo:** hecho del 1 al 8. Ruido y noche en modo libre son M cada uno, porque hoy dependen del nivel.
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
**Regla:** de a una, en orden, frente a la entrada. Se paga en tres partes y cada parte tarda un tercio de día en levantarse. Da una ventaja que se nota. La primera aparece en Granja escuela.

| Orden | Obra | Cada parte | Total | Ventaja |
|---|---|---|---|---|
| 1 | Escuela del zoo | $8.000 | $24.000 | Cada día viene una escuela a ver una especie feliz: fama y dinero |
| 2 | Casa del equipo | $35.000 | $105.000 | Cuidadores, limpiadores y veterinarios van el doble de rápido |
| 3 | Tren del zoo | $100.000 | $300.000 | 20% más gente, y los corrales sin camino también se visitan |

La barra de abajo ofrece la parte siguiente cuando el dinero alcanza y sobra un 20%. En Fama se ve siempre cuál es y cuánto falta. Tocar la obra en el mapa abre Fama.
No hay costo de mantenimiento: ninguna partida guardada pierde dinero.
Datos en `big-works.js` (`S.works`), modelos en `works-yard.js`.

Después, sin hacer: red de faroles, hospital, centro de cría y gran refugio.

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

### La alegría paga

**Regla:** con menos del 75% de los animales felices, el zoo cobra menos, hasta un 40% de lo normal. Pesa poco en un zoo chico y todo desde 30 animales. En partidas guardadas entra de a poco, en 5 días, y nunca deja a nadie perdiendo dinero.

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

**Regla:** al terminar cada día de juego, un aviso chico, y el detalle en Dinero si lo tocas. Dos renglones:
1. Lo que quedó: «Hoy ganaste $12.400».
2. Una sola cosa que pasó: la visita, una cría, una propuesta o «Lo más visto: las cebras». Lo que está mal ya lo dice la barra de abajo y no se repite. Una excepción: si el dinero bajó y hay corrales sin camino, el informe lo dice primero.

Reemplaza al aviso de día de hoy, no se suma.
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
4. Tres obras y encargos 5 a 8.
5. Programas de cría y encargos 9 a 11.
6. El resto de las obras y la vuelta a casa.

## Lo que hay que mirar jugando

- Que el escalón 4 llegue antes de la primera hora. Si no, la complejidad aparece tarde.
- Que siempre haya algo útil para hacer en menos de un minuto y otra cosa que tome un día de juego.
- Que nadie lea dos órdenes opuestas: se prueba con una partida que junta encargo, visita y consejo, y se comparan las especies que nombra cada uno.
