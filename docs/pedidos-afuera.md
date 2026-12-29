# Pedidos para otras herramientas (23/12)

Lo que Claude no puede hacer desde acá, listo para copiar en ChatGPT (imágenes) o en otra herramienta. Cuando vuelva cada archivo, se sube al repo en la carpeta indicada y Claude lo integra.

Lo que Claude **sí** hace: el código, los modelos 3D procedurales con three.js, los niveles, la economía y la interfaz.
Lo que **no** hace: imágenes pintadas (ilustración, texturas a mano, arte de tapa), música, efectos de sonido y voces.

---

## 1. Postales de los mundos para el mapa (ChatGPT, imágenes)

Una por mundo. Van en `look-test/m/postales/<mundo>.webp`.

```
Ilustración cuadrada 1024x1024, estilo diorama isométrico cozy, como un juego de zoológico para el celular.
Colores suaves y cálidos, luz de media tarde, sombras largas y suaves. Sin texto, sin logos, sin personas en primer plano.
Escena: [ESCENA]
Formas simples y redondeadas, como juguetes de madera pintados. Fondo que se funde en un color plano [COLOR DE FONDO].
```

Escenas, una por imagen:
- El pantano: laguna con plantas flotantes, una casita de madera sobre el agua, carpinchos en la orilla. Fondo verde agua.
- El polo: hielo y nieve, un iglú, un faro rojo y blanco, osos polares. Fondo celeste claro.
- La selva: árboles altos, una cascada, una pasarela colgante, un jaguar sobre una rama. Fondo verde oscuro.
- El gran zoo: un portón de hierro antiguo, un trencito, árboles en flor, jirafas al fondo. Fondo lila suave.

### Postales de los mundos 1 a 6 (pedido del 23/12, tarde)

Mismo prompt de arriba, mismo tamaño y mismo estilo que las cuatro que ya llegaron. Cada escena repite el ícono que ese mundo tiene en la isla del mapa, para que la postal y el mapa se reconozcan. Van en `look-test/m/postales/` con estos nombres: `granja.webp`, `zoo.webp`, `desierto.webp`, `sabana.webp`, `rio.webp`, `estrellas.webp`.

- La granja: un granero rojo de techo a dos aguas, un molino de viento con aspas de madera, fardos de pasto, una vaca y un caballo junto a un corral de madera. Fondo verde manzana.
- El zoo: la boletería de entrada con un toldo a rayas verdes y blancas, globos de colores atados a un poste, un camino de piedras y un lobo mirando desde su corral. Fondo verde menta.
- El desierto: un oasis con una laguna chica, tres palmeras inclinadas, una carpa de tela clara y dos camellos descansando en la arena. Fondo arena clara.
- La sabana: un baobab grande de copa plana, un jeep de safari amarillo arenoso, jirafas y cebras en el pasto seco. Fondo ocre suave.
- El río: una casita de piedra con un molino de agua de madera sobre un arroyo, dos hipopótamos en el agua y juncos en la orilla. Fondo celeste.
- Las estrellas: un escenario redondo con columnas blancas y techo violeta, una estrella dorada arriba, un panda sentado comiendo bambú y un ciervo con astas grandes. Fondo lila.

Cuando lleguen: en `look-test/index.html`, agregar `card:'<nombre>'` a cada uno de los seis primeros `CHAPTERS`, igual que en los mundos 7 a 10. La postal de la granja no tiene momento de apertura (el mundo 1 arranca abierto): se puede mostrar la primera vez que se abre el mapa. Eso lo conecta Claude.

### Postal del mundo 11 y su música (pedido del 23/12, noche)

Mismo prompt y estilo que las otras diez. Va en `look-test/m/postales/islas.webp`.

- Las islas: una isla de arena y rocas negras con un faro de rayas rojas y blancas, una tortuga gigante en primer plano, flamencos rosados en una laguna baja y dos pingüinos sobre las rocas. Mar turquesa alrededor. Fondo turquesa claro.

Música para el mundo 11, si se consigue: un loop instrumental de 1 a 2 minutos, CC0 o de uso libre, con aire de isla (ukelele, steel drum o marimba, tranquilo). Va en `look-test/m/musica/tema-islas.mp3`, con el nombre del autor y el link de la fuente para los créditos. Si no aparece una buena, las islas usan `tema-principal` y no pasa nada.

Cuando lleguen: agregar `card:'islas'` al último de los `CHAPTERS` en `look-test/index.html` y sumar `islas` a la lista de temas de `look-test/audio.js`. Eso lo conecta Claude.

## 2. Texturas de pelaje (ChatGPT, imágenes)

Van en `look-test/m/<especie>-coat.webp`. Tienen que ser planas, sin luz ni sombra, y repetirse sin cortes.

```
Textura plana y cuadrada de 1024x1024 de pelaje de [ANIMAL], vista de arriba, sin iluminación ni sombras, sin fondo, que se repita sin costuras en los bordes.
Estilo pintado a mano, simple, para un juego 3D cozy. Solo el patrón y el color del pelaje: [PATRÓN].
```

- Jaguar: fondo dorado anaranjado, rosetas negras abiertas con un punto adentro, más chicas hacia las patas.
- Cebra: rayas negras y blancas limpias y parejas, sin manchas (reemplaza la textura actual, que trae manchas en la frente).
- Tapir: gris marrón liso con apenas variación.

## 3. Arte de tapa y logo (ChatGPT, imágenes)

```
Arte de portada horizontal 1920x1080 para "Zoorito", un juego cozy de armar un zoológico.
Diorama isométrico de una isla con corrales, un elefante, una cebra y una jirafa, un trencito y visitantes chiquitos.
Paleta cálida y suave, luz de atardecer. Dejá el tercio de arriba despejado para el título. Sin texto.
```

## 4. Música y sonidos (otra herramienta: Suno para música, ElevenLabs para efectos)

ChatGPT no hace audio. Para música, en Suno:
```
Instrumental cozy de 2 minutos para un juego de zoológico, en loop.
Guitarra acústica suave, marimba y una flauta. Tempo tranquilo, alegre sin ser infantil.
```
Efectos cortos (ElevenLabs Sound Effects), uno por archivo, en `look-test/m/sfx/`: moneda al cobrar, portón que se abre, animal que come pasto, campanita de logro, visitantes que aplauden de lejos.

## 5. Modelos 3D (Codex o una sesión en la Mac, opcional)

Blender abre una ventana en la computadora. Desde la nube no se maneja, así que esto es para una sesión de Claude Code o Codex en la Mac con Blender instalado:
```
Con Blender, modelá un [ANIMAL] low-poly estilizado y cozy (menos de 3.000 triángulos), en pose parado, de 1 metro de alto, mirando a +X.
Sin texturas: colores por material. Exportá un GLB a look-test/m/<especie>.glb y validalo con glTF-Validator.
```

## Qué llegó (23/12/2026)

Todo está en `look-test/m/`. Conectado al juego: la tapa (pantalla de carga), las diez postales (al abrirse cada mundo; la de la granja, la primera vez que se abre el mapa), los cinco efectos y la música (ver abajo). Los pelajes y `carpincho.glb` se retiraron el 24/12/2026: desde ese día todos los animales se esculpen con código (ver `new-animal.md`).

| Archivo | Qué es |
|---|---|
| `postales/pantano.webp`, `polo.webp`, `selva.webp`, `gran-zoo.webp` | Postales de 1024x1024 |
| `portada.webp` | Tapa de 1920x1080, sin texto, tercio de arriba libre |
| `sfx/moneda.mp3`, `porton.mp3`, `pasto.mp3`, `logro.mp3`, `aplausos.mp3` | Efectos recortados y nivelados. Falta que alguien los escuche |

- `cebra-coat.webp` no reemplaza a `zebra-coat.webp`: esa está hecha para las UV del modelo de la cebra.
- Música, en vez de Suno (su plan gratis no permite descargas). Las dos son CC0 de OpenGameArt: uso comercial libre, sin crédito obligatorio. Son loops completos: conviene reproducirlos con Web Audio (`loop = true`), porque un `<audio loop>` puede dejar un silencio en la unión.
  - `musica/tema-principal.mp3`: "Apple Cider" (loop, 1:26), de Zane Little Music. https://opengameart.org/content/apple-cider-juiced
  - `musica/tema-alternativo.mp3`: "Bluebonnet" (loop, 1:48), de Kistol. https://opengameart.org/content/bluebonnet

### Dónde suena cada cosa (conectado el 23/12)

| Sonido | Cuándo |
|---|---|
| Moneda (hecha con código, `sound-plan.js`) | Vendes un animal, un visitante te paga un pedido, o termina un día en que entró más de lo que gastaste y todos están bien. `moneda.mp3` ya no se usa: casi toda su energía está por encima de 8 kHz |
| `porton` | Vuelves al mapa y se abrió un nivel o un mundo nuevo: primero el chirrido, después el golpe del pestillo cuando cae el candado |
| `pasto` | Pintas piso de pasto: una de tres mordidas al azar, no más de una vez cada 0,6 s |
| `logro` | Ganas una estrella en un nivel, o subes de categoría en el modo libre. Dos estrellas juntas suenan una sola vez |
| `aplausos` | Ganas el nivel, una sola vez |
| Lluvia, grillos y viento (hechos con código, `ambience.js`) | Mientras llueve; en los niveles de noche sin lluvia ni nieve; y en el descanso entre una vuelta de la música y la siguiente |
| Música | Los mundos se turnan los dos temas y el modo libre usa `tema-alternativo`; el mapa sigue con el que estaba sonando. Cada vuelta termina con un descanso de 12 a 18 s con viento suave. De noche suena un poco más apagada. Se carga con el primer toque y se corta cuando la pestaña queda oculta |

Con Sonido y Música en cero no se abre el audio ni se baja nada. En el iPhone, la música suena aunque el teléfono esté en silencio; con la música apagada, los efectos respetan el silencio y no cortan otra aplicación.

### Lo que falta: voces de animales

Hoy tienen voz el oso pardo, el oso polar y el pavo real. Hay cuatro más listas (oveja, camello, pingüino y gorila) a la espera de confirmar su licencia original: ver [sonidos.md](sonidos.md). No se inventan con código: una especie sin grabación queda callada.

Sin grabación real de uso libre en OpenGameArt: león, elefante, tigre, lobo, caballo, vaca, cerdo, cabra, cebra, babuino, hipopótamo, rinoceronte, flamenco, lobo marino, gallina y el resto de las especies. Sirven grabaciones propias o de [Freesound](https://freesound.org) con el filtro Creative Commons 0.
