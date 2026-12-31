# Críticos

Agentes que juegan Zoorito como la gente más dura de Reddit o de Twitter y cuentan qué se rompe, qué se siente raro y qué queda feo. El robot de `tools/robot/play.cjs` dice si un nivel se puede ganar; estos dicen si da gusto.

## Cómo juega un crítico

`node tools/critics/player.cjs <host> <puerto> <phone|side|desk> <carpeta de capturas> [minima|media|alta]` abre el juego y espera órdenes, una por renglón:

```bash
curl -s --data-binary 'level 12
look
shot' http://127.0.0.1:5701/
```

- `look` lista los botones con su posición y el texto. `shot` saca una captura y devuelve la ruta. `film 6` saca seis, una cada 0,1 s.
- `tap x y`, `drag x y x2 y2`, `hover x y`, `wheel dy`, `key Escape`, `type texto`, `size ancho alto`, `back`, `reload`.
- `wait 8` deja correr el juego ocho segundos. Entre una orden y otra el juego queda quieto, para que cinco críticos entren en una máquina.
- `level 30` o `level free` salta a un nivel. Con `FRESH=1` arranca como alguien que nunca jugó.

## Quiénes son

| Crítico | Aparato | Qué mira |
|---|---|---|
| **Tycoon de Reddit** | compu | Economía, trampas, niveles que se ganan solos o que mienten, números que no cierran |
| **Capturas de Twitter** | compu, calidad media | Lo feo en 3D: cosas que se atraviesan, flotan, saltan o se mueven raro |
| **Primera vez, sin paciencia** | teléfono, partida nueva | Lo que no se entiende, toques que no hacen nada, esperas |
| **Rompetodo** | teléfono acostado | Tocar rápido, volver, girar, recargar, deshacer, cambiar de idea a la mitad |
| **Pixel por pixel** | teléfono y compu | Textos, ventanas, tienda, mapa, alineación, palabras repetidas |
| **Sentido Común** | teléfono | Lo raro: lo que no pasaría en la vida real, lo que ya se dijo, lo que nadie diría así. Su guía es [`sentido-comun.md`](sentido-comun.md) |
| **Ojo Humano** | teléfono y compu | Alineación, huecos, filas con un botón suelto, hermanos desparejos, lo mismo en otro lugar. Su guía es [`ojo-humano.md`](ojo-humano.md) |

Y los de oficio, que además leen el código cuando les toca:

| Crítico | Qué mira |
|---|---|
| **Textos e historia** | Español neutro con tú, viudas, tres líneas donde entran dos, historias que no dicen nada |
| **Diseñador de producto** | Si cada ventana se entiende sola, qué botón pesa más, qué pasa al tocar |
| **Tipografía** | Tamaños, pesos, interlineado, cortes de línea, números, contraste |
| **Diseñador de juegos** | Si hay decisiones de verdad, cómo se enseña cada cosa, ritmo y dificultad |
| **Artista 3D** | Siluetas, materiales, luz, cosas que se atraviesan, animaciones |
| **Backend** | Guardado, nube, versiones viejas, dos dispositivos, partidas rotas |
| **Frontend** | Orden del código, repeticiones, foco del teclado, velocidad |
| **Seguridad** | Páginas y datos armados para romper el juego (`tools/seguridad/`) y las reglas de la base |

## Reglas

- **Se juega con los dedos.** Lo único de adentro que se usa es `level`. Nada de tocar el estado del juego ni leer el código para inventar un problema.
- **Un hallazgo trae pasos que otra persona pueda repetir, una captura y qué esperaba.** Si no se pudo repetir una segunda vez, se dice.
- **Como mucho ocho por ronda, del que más molesta al que menos.** Un gusto personal se marca como gusto.
- **No arreglan.** Quien arregla repite cada hallazgo antes de tocar nada, y anota también los que descarta y por qué, en `log.md`.
- **Antes de la ronda se lee `log.md`**, para no reportar lo ya resuelto o ya decidido.

## La mano sola

`node tools/critics/hand.cjs <host> <carpeta de capturas> <niveles> [segundos por nivel]` juega el tutorial tocando sólo lo que señala la mano y anota estrellas, paso y cartel. Se corre antes de cada ronda en los niveles 1 a 10: cada uno tiene que terminar en `111`, y una línea que se queda en `-` a mitad de un paso es una guía trabada. En la ronda 5 encontró en el nivel 3 un paso sin cartel ni mano que ninguno de los ocho jugadores reportó.
