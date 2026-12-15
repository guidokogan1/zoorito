# Cómo crear un animal nuevo

Guía de punta a punta para que un agente sin contexto pase de una hoja de vistas a un animal que camina y come en el
juego. Todos los comandos se corren desde la raíz del repo. Los archivos de trabajo van en `work/<id>/`, que git ignora.

`<id>` es el identificador de la especie en el juego (`cebra`, `camello`, `leon`); `<Name>` es el nombre del GLB
(`Zebra`, `Camel`, `Lion`). Trabajá en una rama propia que salga de `main`: `git switch -c animal-<id>`.

Hay dos momentos en que el trabajo es de una persona y vos esperás: la hoja de vistas (paso 1) y el login de Hugging
Face (paso 0). También pedí permiso antes de instalar lo del paso 0 si tus reglas lo piden.

## 0. Qué hace falta

| Herramienta | Para qué | Cómo comprobarla |
|---|---|---|
| Blender 5.x | rig, pintura, exportación | `blender --version` |
| Python 3 con Pillow | recortar la hoja | `python3 -c "import PIL"` |
| `uv` | entorno para el cliente de Hugging Face | `uv --version` |
| Node 20+ y Playwright | capturas y smoke | `npx playwright --version` |
| Cuenta de Hugging Face | cuota de GPU para generar la malla | `.venv/bin/hf auth whoami` |

```sh
uv venv .venv
uv pip install --python .venv/bin/python gradio_client huggingface_hub pillow
npm install --no-save --package-lock=false playwright
npx playwright install chromium
```

Login en Hugging Face: lo hace una persona, una sola vez, con `.venv/bin/hf auth login` y un token de
huggingface.co/settings/tokens con permiso de lectura. El token queda en la caché de `huggingface_hub`.
**Nunca imprimas, copies ni commitees el token.** `gen.py` lo lee solo con `get_token()`.

```sh
mkdir -p work/<id>
```

Servidor para probar, en otra terminal:

```sh
python3 -m http.server 3000 --directory look-test --bind 127.0.0.1
```

## 1. La hoja de vistas (ChatGPT)

Una persona la genera en ChatGPT con la herramienta de imágenes. Adjuntá como referencia de estilo
`look-test/sprites/caballo.webp` (o cualquier animal ya aprobado) y pedí:

> Hoja de referencia de modelado 3D de un/a **<animal>** adulto/a, anatomía real (proporciones, articulaciones,
> pezuñas o patas, orejas, cola), estilo de juguete 3D mate como la imagen adjunta, sin sombra en el piso.
> Cinco vistas del mismo animal en una sola imagen horizontal, en este orden de izquierda a derecha: **frente**,
> **perfil mirando a la izquierda**, **atrás**, **tres cuartos**, **desde arriba con la cabeza hacia arriba**.
> Fondo gris claro liso, las cinco vistas a la misma escala, paradas sobre la misma línea, sin texto ni etiquetas.
> Pose quieta, cabeza en posición natural, las cuatro patas visibles en el perfil.

La persona la guarda como `work/<id>/sheet.png`. Pedísela, decile esa ruta exacta y seguí recién cuando el archivo
exista. La hoja de la cebra que funcionó mide 1448 × 1086.

Si la hoja no muestra las cinco vistas separadas, o el perfil mira a la derecha, pedila de nuevo: el resto del proceso
depende de ese orden.

## 2. Recortar las vistas

```sh
python3 tools/gen3d/crop.py work/<id>/sheet.png work/<id>
```

Escribe `front.png`, `side.png`, `back.png`, `three_quarter.png`, `top.png` (fondo transparente, 768 × 768) y una
copia `_white.png` de cada una. Los cortes por defecto son columnas de una hoja de 1448 × 1086, entre `y` 180 y 840.
Si tu hoja es distinta, medí en píxeles dónde empieza y termina cada animal (abrí la imagen, o
`python3 -c "from PIL import Image; print(Image.open('work/<id>/sheet.png').size)"` y proporcioná) y pasá las
columnas como tercer argumento y las filas como cuarto:

```sh
python3 tools/gen3d/crop.py work/<id>/sheet.png work/<id> '{"front":[20,200],"side":[200,745],"back":[745,925],"three_quarter":[925,1225],"top":[1245,1385]}' 180,840
```

Si una vista queda vacía, el script se detiene y dice cuál; corregí sus columnas.

Abrí las cinco imágenes y comprobá que cada una tiene un animal entero y nada del vecino.

## 3. Generar la malla (Hunyuan3D-2mv)

```sh
.venv/bin/python tools/gen3d/gen.py tencent/Hunyuan3D-2mv /shape_generation work/<id>/hunyuan2mv.glb \
  '{"mv_image_front":"work/<id>/front.png","mv_image_back":"work/<id>/back.png","mv_image_left":"work/<id>/side.png","steps":5,"seed":1234,"randomize_seed":false,"octree_resolution":256}'
```

Tarda unos 20 segundos y deja una malla sin textura de unos 7 MB. Parámetros del endpoint, leídos con
`Client("tencent/Hunyuan3D-2mv").view_api()`: `caption`, `image`, `mv_image_front`, `mv_image_back`, `mv_image_left`,
`mv_image_right`, `steps`, `guidance_scale`, `seed`, `octree_resolution`, `check_box_rembg`, `num_chunks`,
`randomize_seed`.

Si responde `Error` o habla de cuota: el Space usa la cuota ZeroGPU de la cuenta logueada. Comprobá
`.venv/bin/hf auth whoami`; si no hay cuenta, o la cuota se agotó, pará y pedile a una persona que se loguee o espere
a que se renueve. No pruebes otra cuenta ni otro servicio por tu cuenta.

Mirá la malla antes de seguir:

```sh
ZOO_SCALE=3 ZOO_TARGET=0,0,0 blender -b -P tools/blender/preview.py -- work/<id>/hunyuan2mv.glb work/<id>/raw
```

`preview.py` escribe `<prefijo>-side.png`, `-three.png`, `-front.png` y `-top.png` (acá `work/<id>/raw-side.png`,
etc.). La malla cruda mide unas 2 unidades y está centrada en el origen, de ahí `ZOO_SCALE=3`; los modelos ya pasados
al rig usan los valores por defecto. Cuatro patas separadas, cola despegada de las patas
traseras y cabeza sin agujeros. Si no, generá de nuevo con otra `seed`.

## 4. Pasarla al rig compartido

```sh
ZOO_IN=work/<id>/hunyuan2mv.glb ZOO_OUT=look-test/m/<Name>.glb ZOO_HEAD=1 \
ZOO_SHEET=work/<id> ZOO_VIEWS=side ZOO_COAT_MEDIAN=3 \
blender -b -P tools/blender/from_mesh.py
```

`from_mesh.py` escala la malla a la altura del rig, la apoya en el piso, mueve las patas del esqueleto a las de la
malla, decima con más detalle en cabeza y patas, pesa los huesos, pone ojos de geometría (con párpado y brillo) y
exporta con todos los clips del rig (`Idle`, `Walk`, `Gallop`, `Eating`, `Idle_Headlow`, `Attack_Kick`…). El rig es
el cuadrúpedo de Quaternius de `look-test/m/Horse.glb`: los mismos nombres de hueso sirven para todas las especies.

Pelaje: con `ZOO_SHEET` el color sale de proyectar la hoja sobre la malla y hornearlo en una textura de 512.
Usá `ZOO_VIEWS=side`: mezclar las cuatro vistas promedia rayas y manchas distintas sobre normales ruidosas y las
corta en pedazos (pasó con la cebra). `ZOO_COAT_MEDIAN=3` limpia el ruido del horneado; 9 ya borra rayas.
Para un pelaje de dos tonos (cebra) sumá `ZOO_COAT_LEVELS=0.32,0.48`: lleva todo a crema y casi negro con ese
umbral de luminancia. Sin `ZOO_SHEET` el script pinta zonas con los colores del caballo, que están fijos en el
código: no lo uses para otra especie.

Lo que imprime y qué mirar:

| Línea | Qué tiene que decir |
|---|---|
| `REACH_BEFORE` | largo de la cabeza delante de la pata delantera, sobre la altura del lomo (caballo aprobado: 0.42) |
| `EYES` | dos puntos con la misma `y` y `z` y `x` opuestas |
| `UNWEIGHTED` y `ORPHANS` | `0` |
| `TRIS` | entre 2.000 y 6.000 |
| `WROTE` | la ruta y el peso del GLB; apuntá a 1,1 MB o menos |

Si la cabeza queda corta frente a la hoja, repetí con `ZOO_TIP_REACH=<valor>` (estira el hocico hasta ese largo antes
de decimar). El valor sale de la vista de perfil de la hoja, en píxeles: (punta del hocico hasta el borde delantero de
la pata delantera) ÷ (altura del lomo a mitad del cuerpo). Con la cebra no hizo falta (`REACH_BEFORE` 0.465).

Otros ajustes en la cabecera de `tools/blender/from_mesh.py`: `ZOO_TRIS`, `ZOO_EYE_AT`, `ZOO_EYE_R`, `ZOO_TAIL_*`,
`ZOO_LEGS_BELOW`. No toques `ZOO_HEIGHT` (es la altura del rig, no la del animal; la escala real va en el paso 5).
`ZOO_MANE_DEPTH`, `ZOO_MANE_END` y los colores fijos sólo valen para el caballo sin hoja. Los ojos se buscan en la parte
de la malla que está por encima del 55 % de la altura: en un animal con la cabeza baja, si `EYES` sale fuera de la
cabeza, probá `ZOO_EYE_AT` entre 0.3 y 0.6 y mirá el render.

Render para revisar (textura con `ZOO_TEXTURED=1`; en ese modo los ojos se ven blancos porque Workbench ignora su
color de vértice, en el juego salen bien):

```sh
ZOO_TEXTURED=1 blender -b -P tools/blender/preview.py -- look-test/m/<Name>.glb work/<id>/final
blender -b -P tools/blender/preview.py -- look-test/m/<Name>.glb work/<id>/clip Walk 10
```

Revisá `Walk 10`, `Gallop 4`, `Eating 20` y `Attack_Kick 12`: sin pinchos en las pezuñas, sin tela entre la cola y el
corvejón, la cabeza baja al comer sin romperse.

## 5. Registrarla en el juego

### Reemplazar una especie que ya existe (generada por código)

Mientras una persona no lo apruebe, el modelo nuevo va detrás de un parámetro propio (`<flag>`, por ejemplo `?camello3d`):

- `look-test/index.html`, junto a la línea de `has('viejos')`:
  `if(new URLSearchParams(location.search).has('<flag>')){SP.<id>.file='m/<Name>.glb';delete SP.<id>.gen;}`
- `look-test/imported.js`, junto a la línea de `params.has("viejos")`:
  `if (params.has("<flag>")) rigs.<id> = ["<Name>", "<Nombre visible>", "<hábitat>"];`

Cuando lo aprueba, pasa a ser el de siempre, como el caballo y la cebra: en `SP.<id>` poné `file:'m/<Name>.glb'` y
sacá `gen`, y borrá las líneas del parámetro. Para que `?viejos` siga mostrando el anterior, en `index.html` sumá
`SP.<id>.gen='<id>';delete SP.<id>.file;` dentro del `if` de `has('viejos')`, y en `imported.js` agregá la especie en
la rama `else`:

```js
if (params.has("viejos")) rigs.caballo[0] = "Horse";
else {
  rigs.cebra = ["Zebra", "Cebra", "sabana"];
  rigs.<id> = ["<Name>", "<Nombre visible>", "<hábitat>"];
}
```

Regenerá la miniatura como dice el paso 6.

### Especie que no existe

Además de lo anterior, buscá cómo está cargada una especie parecida (`grep -n "panda" look-test/*.js look-test/index.html`)
y replicala en: la tabla `SP` y `SHOULDER` de `index.html`, la herramienta `'a:<id>'` del grupo `animales`, el icono en
`GI` o en `ICON` (sprite), las listas `tools` de los niveles donde aparezca, y `species.js` si también tiene versión
generada por código. El smoke cuenta 22 especies en el laboratorio: actualizá el número en `tools/smoke.cjs` (el
`assert` y el mensaje).

### Altura real

El juego escala cada animal por la altura del lomo a mitad del cuerpo, no por su lado más largo. Agregá la altura a la
cruz en metros, de una fuente citable (Wikipedia, Animal Diversity Web), en `SHOULDER` de `index.html`. Si el lomo a
mitad del cuerpo no es la cruz (jirafa 0.85, joroba del camello 1.13), sumá la especie a `BACK_SHAPE`. Comprobá en la
consola del juego que `window.__scale.<id>.backGame` sea `SHOULDER × 1.677`.

### Crías

`look-test/ager.js` arma la cría desde el adulto escalando huesos. Sumá la especie a `FAMILY`: `equid` para
pezuñas y patas largas (caballo, cebra, ciervo, y también los camélidos, como la alpaca), `canid` para zorro y lobo.
Sólo si ninguna sirve, una familia nueva con su fila en `BABY`. La regla aprobada: cabeza más grande, cuerpo y cuello más cortos, **patas
casi del largo del adulto** (las crías reales son patilargas) y pezuñas pegadas al final de la pata en cada cuadro.

## 6. Comprobar

Capturas a 1440 y 390, antes (sin el parámetro) y después, caminando y comiendo. `?demo` arma un zoo de muestra;
`&especie=<id>` pone dos adultos de esa especie en el corral de abajo a la izquierda, y `&cria` les suma una cría.

```sh
node tools/capture.cjs "http://127.0.0.1:3000/index.html?demo&especie=<id>&cria" work/<id>/before-1440.png 1440 900
node tools/capture.cjs "http://127.0.0.1:3000/index.html?demo&especie=<id>&cria&<flag>" work/<id>/after-1440.png 1440 900
node tools/capture.cjs "http://127.0.0.1:3000/index.html?demo&especie=<id>&cria&<flag>" work/<id>/after-390.png 390 844
node tools/capture.cjs "http://127.0.0.1:3000/gen.html?<flag>#<id>" work/<id>/lab-1440.png 1440 900
```

Cada corrida imprime `errs`: tiene que ser `[]`. Acciones extra, separadas por ` ;; `: `wait=ms`, `wheel=x,y,pasos`
(zoom), `tap=x,y`, `click=selector`, `key=tecla`, `el=selector@archivo` (captura de un elemento), `shot=archivo`. `eval=expresión` imprime el resultado; sólo ve lo que está en `window`,
por ejemplo `eval=JSON.stringify(window.__scale)` para comprobar qué modelo cargó y a qué altura. `DSF=2` duplica la resolución, `WAIT` cambia la espera inicial y `SEED='{"clave":valor}'` carga un guardado en
`localStorage` antes de abrir la página.
Mirá cada captura: que la especie se reconozca a la distancia del juego, que no flote ni se hunda y que su tamaño
tenga sentido junto a las otras.

```sh
node tools/smoke.cjs "http://127.0.0.1:3000/?<flag>"
node tools/sprites.cjs
```

El smoke tiene que dar los cinco `OK`. Pasa los parámetros de la URL a cada página que abre, así que con `?<flag>`
prueba el modelo nuevo; sin parámetro prueba lo que hoy es el de siempre. No le pases `especie`: su demo cuenta 12
animales. Corré `sprites.cjs` cuando el modelo pasa a ser el de siempre, para que la
miniatura del catálogo muestre el modelo nuevo. Los demás sprites cambian por ruido de compresión: primero
`git add look-test/sprites/<id>.webp` y después `git checkout -- look-test/sprites look-test/coats` para descartar el resto.

## 7. Créditos y licencia

Sumá una línea en `## Recursos y créditos` del `README.md` con la especie, la herramienta y la licencia. Las mallas
salen de Tencent Hunyuan3D 2.0, bajo la **Tencent Hunyuan 3D 2.0 Community License**
(github.com/Tencent-Hunyuan/Hunyuan3D-2, archivo `LICENSE`). Tencent no reclama derechos sobre los resultados, pero la
licencia **no aplica en la Unión Europea, el Reino Unido ni Corea del Sur** y prohíbe usar, distribuir o mostrar los
resultados fuera de ese territorio. Antes de publicar el juego con estos modelos, la persona dueña del proyecto tiene
que decidir qué hacer con eso; no lo resuelvas por tu cuenta.

## 8. Listo cuando

El listón es el caballo aprobado (`look-test/m/HorseH.glb`):

- [ ] Se reconoce la especie en el juego, a la distancia normal, en 1440 y en 390.
- [ ] La cabeza tiene el largo de la hoja y los ojos están apoyados, simétricos, con párpado.
- [ ] `Walk`, `Gallop`, `Eating` y `Attack_Kick` deforman sin romper; pezuñas al final de las patas.
- [ ] 2.000 a 6.000 triángulos, 1,1 MB o menos, un solo material.
- [ ] Altura real en `SHOULDER`, cría en `ager.js`.
- [ ] `errs: []` en todas las capturas y smoke con cinco `OK`.
- [ ] Línea de créditos en el `README.md`.
- [ ] Commit local en `animal-<id>`, con `docs/`, `tools/` y el GLB incluidos. Publicar, pushear o mergear lo decide
  una persona.
