# Zoorito

Juego de gestión de un zoológico en 3D. Construí corrales, cuidá a los animales y descubrí qué necesitan los visitantes a lo largo de 20 niveles o en modo libre.

## Cómo jugar en tu compu

Con Python 3 instalado, ejecutá desde la raíz del repo

```sh
python3 -m http.server 3000 --directory look-test --bind 127.0.0.1
```

- [Jugar](http://127.0.0.1:3000/)
- [Abrir el laboratorio de animales](http://127.0.0.1:3000/gen.html)

Usá un navegador con WebGL. El sitio se sirve por HTTP porque carga módulos y archivos GLB. Las partidas se guardan en el navegador y quedan asociadas a esa dirección y puerto.

## Trabajo en equipo

Actualizá `main` con `git pull --ff-only` y creá una rama por cambio con `git switch -c nombre-del-cambio`. Probá el juego y el laboratorio en escritorio y celular antes de abrir un pull request. Para subir un sitio estático, usá todo el contenido de `look-test/`.

## Recursos y créditos

- [Three.js 0.160.0](https://github.com/mrdoob/three.js/tree/r160), [MIT](look-test/lib/LICENSE). La carpeta `lib` incluye el módulo y una compilación de GLTFLoader y SkeletonUtils con esbuild, con `three` como dependencia externa.
- [Archivo](https://github.com/Omnibus-Type/Archivo), [SIL Open Font License](look-test/lib/Archivo-OFL.txt).
- Modelos animados de [Quaternius, Ultimate Animated Animals](https://quaternius.com/packs/ultimateanimatedanimals.html), CC0, optimizados en GLB.
- Iconos de Lorc, Delapouite y otros autores de [Game-icons.net](https://game-icons.net/), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Se adaptaron el tamaño y el color.
