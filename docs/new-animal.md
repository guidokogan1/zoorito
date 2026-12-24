# Cómo crear un animal nuevo

Los animales se esculpen con código: no hay GLB, Blender ni texturas que descargar. Cada especie es una función que
suma volúmenes blandos, y el motor los funde en una sola piel, le pone pelo o escamas, la articula y la hace caminar.
Todos los comandos se corren desde la raíz del repo. `<id>` es el identificador de la especie (`llama`, `nessie`).

| Archivo en `look-test/` | Qué hace |
|---|---|
| `clay.js` | Funde los volúmenes en una malla y calcula los pesos de cada hueso |
| `anatomy.js` | La clase `Beast`: tronco, cuello, cabeza, patas, ojos, orejas, cuernos, colas, mechones |
| `fauna.js` a `fauna4.js` | Una función por especie. `fauna-index.js` las reúne |
| `pelt.js` | Pelaje, manchas, rayas, escamas y brillo |
| `gait.js` | Paso de cada tipo de cuerpo, descanso, comida, nado |
| `menagerie.js` | Junta todo: `buildAnimal(id, seed, {baby})`, `animate`, `release` |

## 1. Mirar al animal

Antes de escribir, anotá qué lo hace reconocible desde arriba y de lejos: alzada, largo del cuello, línea del lomo,
forma del hocico, dónde van los ojos, qué color va en cada parte y cómo se mueve. La cámara es alta: el lomo, la nuca y
las orejas pesan más que la panza.

## 2. Esculpirlo

Copiá la especie más parecida en `fauna4.js` y cambiá medidas. Las unidades son metros y el animal mira a `+X`.

- `b.H([x, y, z])` pasa un punto de la cabeza al mundo. Los pares (`z` distinto de 0) se espejan solos.
- `lump` suma un volumen a la cabeza y `blob` a cualquier hueso. `k` es cuánto se funde con lo que toca.
- Ojos, narinas, boca y mechones se apoyan sobre la piel ya fundida, así que no quedan flotando.
- `b.paint = (p, n, c, i) => color` pinta por posición. El tipo de estampado va en `PRINT`, en `menagerie.js`.
- Evitá los mechones sueltos en la cara: de cerca parecen hojas. Un volumen blando se lee mejor.

Si se mueve distinto de los demás, dale su paso en `gait.js`.

## 3. Conectarlo al juego

1. `fauna-index.js`: sumar el id.
2. `animal-catalog.js`: nombre, precio, espacio real (`area`, con su fuente en `AREA_SOURCES`), clima y necesidades.
3. `body-size.js`: alzada real en `SHOULDER`. Después `node tools/measure.cjs > /dev/null`, que reescribe `body-measures.js`.
4. `welfare.js`, `movement.js` (`MOVE`), `activities.js`, `save-schema.js`, `fieldguide.js`.
5. `content/freeplay.js`: en qué escalón de fama aparece, con tres nuevos por escalón como máximo.
6. `ui/icons.js`, si necesita ícono propio.

Las leyendas (`real`, `nessie`) no se compran: llegan con una carta. Van en `LEGENDS`, su carta en `content/events.js` y
sus textos en `content/strings.js`, bajo `legend`.

## 4. Verlo

```sh
python3 -m http.server 3000 --directory look-test --bind 127.0.0.1
```

`http://127.0.0.1:3000/viewer.html` muestra cada especie, adulta y cría. Revisá de frente, de perfil, de atrás y desde
arriba, y mirá caminar, comer y descansar:

- los ojos van a los costados o al frente según el animal, y ninguno queda hundido ni salido;
- las patas no patinan ni atraviesan el piso;
- la cría tiene la cabeza grande y las patas cortas, y no es un adulto achicado;
- se reconoce sin leer el nombre a tamaño de ícono.

## 5. Íconos y pruebas

```sh
node tools/sprites.cjs http://127.0.0.1:3000/
node tools/avatars.cjs http://127.0.0.1:3000/
sh .githooks/pre-commit
node tools/smoke.cjs http://127.0.0.1:3000/
```

Cada animal ronda los 10.000 triángulos en el juego. Si pasa de 15.000, sacale detalle antes de sumarlo.
