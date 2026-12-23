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

Todo está en `look-test/m/` y nada está conectado al juego todavía.

| Archivo | Qué es |
|---|---|
| `postales/pantano.webp`, `polo.webp`, `selva.webp`, `gran-zoo.webp` | Postales de 1024x1024 |
| `portada.webp` | Tapa de 1920x1080, sin texto, tercio de arriba libre |
| `jaguar-coat.webp`, `cebra-coat.webp`, `tapir-coat.webp` | Pelajes que se repiten. En el jaguar las manchas cambian de tamaño al repetir en vertical |
| `carpincho.glb` | 2.918 triángulos, 1 m de alto, mira a +X, un material por color, sin esqueleto ni animaciones. Se genera con `tools/blender/carpincho.py` |
| `sfx/moneda.mp3`, `porton.mp3`, `pasto.mp3`, `logro.mp3`, `aplausos.mp3` | Efectos recortados y nivelados. Falta que alguien los escuche |

- `cebra-coat.webp` no reemplaza a `zebra-coat.webp`: esa está hecha para las UV del modelo de la cebra.
- Música, en vez de Suno (su plan gratis no permite descargas). Las dos son CC0 de OpenGameArt: uso comercial libre, sin crédito obligatorio. Son loops completos: conviene reproducirlos con Web Audio (`loop = true`), porque un `<audio loop>` puede dejar un silencio en la unión.
  - `musica/tema-principal.mp3`: "Apple Cider" (loop, 1:26), de Zane Little Music. https://opengameart.org/content/apple-cider-juiced
  - `musica/tema-alternativo.mp3`: "Bluebonnet" (loop, 1:48), de Kistol. https://opengameart.org/content/bluebonnet
