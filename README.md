# Zoorito

Juego de gestión de un zoológico en 3D. Construí corrales, cuidá a los animales y descubrí qué necesitan los visitantes a lo largo de 20 niveles o en modo libre.

## Cómo jugar en tu compu

Con Python 3 instalado, ejecutá desde la raíz del repo

```sh
python3 -m http.server 3000 --directory look-test --bind 127.0.0.1
```

- [Probar el sistema de diseño](http://127.0.0.1:3000/system.html) · [Guía de edición y pruebas](docs/system/implemented.md)
- [Jugar](http://127.0.0.1:3000/)
- [Probar el juego con todo desbloqueado](http://127.0.0.1:3000/index.html?demo): abre un zoo de muestra con todos los niveles, animales y adornos disponibles. Los cambios se pierden al recargar y tu partida normal queda intacta. Sin `?demo`, se abre la progresión habitual desde el nivel 1.
- [Abrir el laboratorio con la vaca](http://127.0.0.1:3000/gen.html#vaca)
- [Ver los corrales de prueba](http://127.0.0.1:3000/corrales.html)

Usá un navegador con WebGL. El sitio se sirve por HTTP porque carga módulos y archivos GLB. Las partidas se guardan en el navegador y quedan asociadas a esa dirección y puerto.

## Playground

Abrí [el playground](http://127.0.0.1:3000/system.html) y buscá una ficha por nombre, caso o categoría. En [Pantallas del juego](http://127.0.0.1:3000/system.html#pantallas), cada captura abre una demo jugable con almacenamiento en memoria. Podés modificar propiedades, comparar estados y copiar un enlace a tu variante. Para empezar, probá [el corral con distintos saldos](http://127.0.0.1:3000/system.html#corral/comparar) o [la pausa a 3×](http://127.0.0.1:3000/system.html#velocidad/reanudar). El catálogo usa ejemplos aislados y los componentes reales. Ejecutá `node tools/stories.cjs` para recorrer todos los casos en Chromium a 320, 390 y 1280 px.

## Felicidad animal

Con comida, agua, espacio mínimo, convivencia segura y limpieza, un animal alcanza **6/10** y cuenta para los objetivos normales. En días de calor algunas especies necesitan sombra. El piso y las preferencias habituales lo llevan a **7/10**. Para subir a 8 necesita un 50% más de espacio; para llegar a 9 y 10 debe cumplir el objetivo propio de su especie que aparece en la ficha del corral y en la Guía de especies. El 10 exige el doble del espacio mínimo y condiciones adicionales. Cada punto entre 8 y 10 mejora un 10% la recaudación de ese grupo. Un corral de 6 recauda un 10% menos que uno de 7.

Por ejemplo, dos caballos pueden llegar a 10/10 en un corral de **14 × 4** con al menos 60% de pasto y 12 casillas de pasto conectadas. Necesitan comida y agua, con un tramo despejado de **14 casillas de largo y dos de ancho** para galopar. Los corrales admiten hasta 64 casillas, así que esa forma ya es construible en modo libre. El último escenario tiene una tercera estrella opcional por conseguir un panda de 10/10.

## Laboratorio

Arrastrá para girar la cámara, usá la rueda o dos dedos para acercarte y presioná Mayús mientras arrastrás para ajustar el encuadre con zoom. Las flechas cambian la especie y Escape restablece la cámara. Podés alternar entre caminar y comer, mostrar una cría o cambiar de camada.

El laboratorio muestra las 22 especies del juego. En la vista de corrales se agrupan las 15 especies generadas por código, la criatura del lago y los árboles de prueba.

## Trabajo en equipo

Actualizá `main` con `git pull --ff-only` y creá una rama por cambio con `git switch -c nombre-del-cambio`. Probá el juego y el laboratorio en escritorio y celular antes de abrir un pull request. Para subir un sitio estático, usá todo el contenido de `look-test/`.

### Dónde ajustar el aspecto

- `look-test/species.js` define proporciones, colores y rasgos. `sculpt.js` arma las mallas y `animals.js` articula y anima los modelos.
- `imported.js` carga los siete modelos GLB del laboratorio. `finish.js` unifica el sombreado de los animales del juego y del laboratorio.
- `habitat.js` genera vegetación, agua y objetos. `demo.js` define el parque de muestra.
- `viewer.js` y `lab.css` controlan la cámara y la interfaz del laboratorio.

### Animales nuevos

Para crear un animal o rehacer uno con un modelo 3D, seguí [docs/new-animal.md](docs/new-animal.md). Los agentes de código arrancan por [AGENTS.md](AGENTS.md).

### Pruebas y recursos generados

Para jugar alcanza con el servidor de Python. Para trabajar en los gráficos, con Node y el servidor anterior activo, ejecutá en otra terminal desde la raíz del repo

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node tools/sprites.cjs
node tools/smoke.cjs
node tools/mobile.cjs
node tools/habitat.cjs
node tools/tokens.mjs --check
node tools/system.cjs
node tools/stories.cjs
node tools/screens.cjs
node tools/labs.cjs
node --test tools/welfare.test.mjs
node tools/welfare-browser.cjs
```

El primer script renderiza miniaturas transparentes desde los modelos 3D y genera las variantes de pelaje definidas en `coats.js`. Si modificás los modelos, los materiales o las texturas, incluí también los cambios de `look-test/sprites/` y `look-test/coats/`. El segundo script prueba el laboratorio, los corrales, el primer nivel y el aislamiento del guardado en la demo con un perfil temporal de Chromium. El tercero reproduce los gestos del tutorial y verifica la navegación al cambiar de tamaño. El cuarto comprueba la distribución de los ocho biomas y la visibilidad de los animales. Los dos últimos verifican la escala de felicidad y sus efectos en una partida aislada. Las mediciones y los criterios para sumar controles están en la [auditoría móvil](docs/mobile.md).

## Recursos y créditos

- Los fondos del laboratorio, `sabana.png` y `pradera.png`, se generaron para Zoorito con la herramienta de imágenes de OpenAI.
- [Three.js 0.160.0](https://github.com/mrdoob/three.js/tree/r160), [MIT](look-test/lib/LICENSE). La carpeta `lib` incluye el módulo y una compilación de GLTFLoader y SkeletonUtils con esbuild, con `three` como dependencia externa.
- [Archivo](https://github.com/Omnibus-Type/Archivo), [SIL Open Font License](look-test/lib/Archivo-OFL.txt).
- Modelos animados de [Quaternius, Ultimate Animated Animals](https://quaternius.com/packs/ultimateanimatedanimals.html), CC0, optimizados en GLB.
- Caballo (`HorseH.glb`) y cebra (`Zebra.glb`): mallas generadas con [Tencent Hunyuan3D 2.0](https://github.com/Tencent-Hunyuan/Hunyuan3D-2) (Hunyuan3D-2mv) a partir de hojas de vistas hechas con la herramienta de imágenes de OpenAI, montadas sobre el esqueleto de Quaternius con `tools/blender`. Licencia Tencent Hunyuan 3D 2.0 Community License, que no aplica en la Unión Europea, el Reino Unido ni Corea del Sur.
- Iconos de Lorc, Delapouite y otros autores de [Game-icons.net](https://game-icons.net/), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Se adaptaron el tamaño y el color.
