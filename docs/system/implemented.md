# Guía de edición de Zoorito

[Plan](README.md) · [Alcance por sistema](coverage.md) · [Playbooks previstos](playbooks.md)

Desde la raíz del repo, serví la carpeta estática con Python 3.

```sh
python3 -m http.server 3000 --directory look-test --bind 127.0.0.1
```

Abrí [el playground](http://127.0.0.1:3000/system.html). La vista general muestra una tarjeta por ficha. El menú lateral se convierte en selector en pantallas chicas. Todo funciona con el servidor del juego.

## Probar un caso y compartirlo

1. Abrí [Botón compacto](http://127.0.0.1:3000/system.html#boton/compacto). Cambiá el texto, el ícono y el tono. El ejemplo de código se actualiza al editar.
2. Elegí **Comparar**. La primera tarjeta muestra tu variante junto a los casos de referencia. Probá las acciones de cada tarjeta. **Vista individual** vuelve a tu edición y **Restablecer** recupera los valores iniciales del caso.
3. Con **Copiar enlace** compartís una ficha, el caso elegido y sus propiedades. El fragmento de URL incluye el texto que ingresaste. Usá datos ficticios. El enlace necesita que la otra persona tenga acceso al mismo servidor o una copia del proyecto en la misma dirección. Para servidores distintos, compartí el fragmento que empieza con `#`.
4. Probá [los casos del corral](http://127.0.0.1:3000/system.html#corral/comparar). Cada tarjeta maneja un saldo independiente. Los clics, las compras y los cambios de velocidad son temporales y quedan fuera del enlace y de las partidas del juego.

La ruta `system.html#ficha/caso` abre una historia. `system.html#ficha/comparar` muestra las variantes de esa ficha. Las propiedades numéricas, booleanas, de texto y de lista se reconstruyen desde los controles de la ficha. El código copiable usa rutas relativas a `look-test/`.

### Probar en poco espacio

En las fichas de patrones del juego elegí el ancho máximo, activá **Texto grande** y alterná **Paisaje**. El indicador informa el ancho disponible para el componente. El control modifica su contenedor. Para probar los gestos, la cámara y las reglas de pantalla usá la demo. Estas preferencias se mantienen al cambiar de caso en la vista individual y quedan fuera del enlace compartido.

### Editar la campaña y el mazo

- [Inicio del nivel](http://127.0.0.1:3000/system.html#inicio/primercorral) lee la campaña desde `content/levels.js`. Conservá el orden para que las partidas guardadas sigan abriendo el nivel correcto y mantené la clave de cada historia al renombrarla. El caso de herramienta nueva usa una sombrilla de ejemplo. En el juego, los desbloqueos se calculan según las herramientas de los niveles anteriores.
- Usá `budgetGoal(límite)` para la estrella de presupuesto. El límite es inclusivo. Probá [objetivos en distinto orden](http://127.0.0.1:3000/system.html#metas/extra), [presupuesto agotado](http://127.0.0.1:3000/system.html#victoria/reiniciar) y [derrota](http://127.0.0.1:3000/system.html#derrota/costos).
- Editá las cartas en `content/events.js`. Ahí también están la duración del aviso y las acciones preventivas. En `index.html` se deciden la probabilidad, los efectos y el momento de activación. [Compará el mazo](http://127.0.0.1:3000/system.html#carta/comparar) y abrí [la alerta de calor](http://127.0.0.1:3000/?demo&pantallas#carta) para verla en la partida.

## Pantallas y laboratorios

[Explorá las pantallas completas](http://127.0.0.1:3000/system.html#pantallas). El filtro por categoría separa parque, gestión, construcción y progreso. Abrí una captura para probar los controles reales de la pantalla. Las rutas usan `?demo&pantallas#ruta` y solo se habilitan en la demo en memoria. Las acciones simuladas del catálogo son independientes de las acciones en el juego.

Los visores de [especies](http://127.0.0.1:3000/system.html#especie), [corrales](http://127.0.0.1:3000/system.html#corrales) y [objetos](http://127.0.0.1:3000/system.html#objeto) usan miniaturas para comparar sin cargar decenas de escenas WebGL. **Ver en 3D** monta el visor solicitado. Cerrar el diálogo retira el visor. El laboratorio de corrales acepta las especies de generación procedural. El visor de especies incluye también las importadas.

## Dónde editar

Las rutas de esta tabla son relativas a `look-test/`. La página de prueba carga las piezas del juego y sus propios datos de ejemplo. El juego nunca importa el catálogo.

| Ficha | Origen | Uso en esta entrega |
|---|---|---|
| [Tokens](http://127.0.0.1:3000/system.html#tokens) | `ui/tokens.js` y `ui/palette.js` | Tema base del juego, colores del laboratorio, tamaños táctiles y catálogo |
| [Íconos](http://127.0.0.1:3000/system.html#iconos) | `ui/icons.js` | Registro compartido. Conservá los ID de los dibujos de 24 y 512 unidades. La variante de 512 tiene prioridad |
| [Button](http://127.0.0.1:3000/system.html#boton) y [IconButton](http://127.0.0.1:3000/system.html#icono) | `ui/components.js` y `ui/components.css` | Guía del nivel, deshacer, acciones para resolver necesidades y confirmación |
| [ButtonGroup](http://127.0.0.1:3000/system.html#grupo) | Mismos módulos | Disponible para adopción. Admite acciones independientes y un callback por ID |
| [Price](http://127.0.0.1:3000/system.html#precio) | Mismos módulos | Tarjetas de construcción, incluidos mínimos y precios por tramo |
| [PlacementBar](http://127.0.0.1:3000/system.html#barra) | Mismos módulos | Confirmación táctil de cuidado, decoración y eliminación. El juego conserva el anclaje y los estilos de la barra inferior |
| [Sparkline](http://127.0.0.1:3000/system.html#linea) y [BarChart](http://127.0.0.1:3000/system.html#barras) | Mismos módulos | La línea se usa en Plata. Las barras están disponibles en el catálogo. Ambos aceptan una serie y una etiqueta |
| [SpeedControl](http://127.0.0.1:3000/system.html#velocidad/reanudar) | `ui/components.js` y `ui/components.css` | Pausa y velocidad del HUD. El juego conserva el reloj y recibe los cambios por `onChange` |
| [Corral de prueba](http://127.0.0.1:3000/system.html#corral) | `content/care.js`, `content/economy.js`, `care-view.js` | Precio, compra, ubicación y consumo de objetos. La maqueta 2D usa las reglas de compra. Los modelos 3D se prueban en el juego y con `tools/habitat.cjs` |
| Indicadores, objetivo, guía y aviso | `ui/game.js`, `ui/game.css` | El controlador actualiza las cifras durante la partida. El aviso usa el posicionamiento del juego |
| Dock de herramientas | `ui/hud.css`, `renderTray` en `index.html` | Recursos arriba, herramientas abajo al centro en todos los dispositivos. Con puntero, el catálogo abre sobre el dock, la ficha del corral flota a la derecha y Terreno queda abajo a la izquierda. Deshacer y Quitar son solo ícono con tooltip; las categorías llevan ícono y nombre corto |
| Navegación, menú, ajustes y confirmación | `ui/game.js`, `mobile.css` | Las plantillas comparten identificadores con los gestos y atajos del juego |
| Compra, ánimo, necesidades y ficha del corral | `ui/game.js` | Cada control recibe valores ya calculados por la simulación |
| Reputación, entrada, eventos, tickets y mapa | `ui/game.js` | La escena mantiene los contratos de interacción y el progreso |
| Partida | `content/levels.js`, `content/events.js`, `ui/game.js` | Inicio, objetivos, victoria, derrota y cartas |
| Visores y recursos | `ui/assets.js`, `content/objects.js`, `content/rigs.js`, `species.js` | Tarjetas, recursos, identificadores y nombres |
| Pantallas y recorridos | `ui/screens.js`, `index.html`, `screens/` | Cada entrada tiene una ruta de demo, una comprobación visible y una captura generada |

### Cambiar el tamaño de los botones compactos

Editá `compact` en `ui/tokens.js`. En dispositivos con puntero grueso se aplica el mínimo `tap`. Si cambiás el color primario, revisá `action-primary` y sus alias. Los valores con `@` referencian otro token del mismo tipo.

```sh
node tools/tokens.mjs
node tools/tokens.mjs --check
```

Versioná el CSS generado junto a la fuente. La comprobación detecta CSS desactualizado, referencias rotas, tipos incompatibles y ciclos. El navegador comprueba las propiedades resueltas en la prueba del catálogo. Servir o desplegar el juego sigue sin requerir compilación.

### Cambiar el bebedero

1. Editá `care.agua` en `content/care.js`. Usá `price` para el precio, `capacity` para animales por unidad y `life` para la duración base en segundos simulados. El consumo efectivo depende del corral. Mantené los ID `agua` y `o:agua` para la compatibilidad con partidas y niveles.
2. En el corral de prueba, elegí una baldosa, cancelá y revisá el saldo. Intentá comprar sobre el árbol, el agua o un objeto ya colocado. Bajá el saldo inicial por debajo del precio y probá otra compra.
3. Abrí Primer corral y verificá el costo en construcción, en la barra y después de confirmar. Probá deshacer, salir y recargar. Una partida existente conserva el estado de sus objetos.
4. Para cambiar el modelo, editá `props.agua` en `habitat.js` y regenerá las miniaturas según el README. La fábrica de `care-view.js` coloca la vista previa y el objeto definitivo sobre el mismo terreno. La geometría se comparte entre instancias.

**Límite de responsabilidades.** La consulta `careIssue` valida la posición sin tocar el saldo. `placeCare` revalida, cobra mediante `charge` y agrega un único registro `{t,c,r}`. Devuelve texto vacío al completar o el motivo del rechazo. Al integrar otra pantalla, mantené una sola llamada dentro de la acción que ya controla el historial. El juego conserva guardado, efectos, animación y deshacer. Las compras en lote siguen teniendo su propia política.

### Agregar una ficha

Definí la interfaz con JSDoc junto a la función en `ui/components.js`. Usá texto de DOM para etiquetas y el registro de íconos para SVG. Los componentes son nodos nativos. Cuando una vista anterior necesita una cadena HTML, vinculá los eventos después de insertar el contenido porque `outerHTML` descarta los listeners.

- En `ui/playbooks.js`, agregá una entrada en `pages` con grupo, título, ícono, descripción, propiedades, guía y casos límite. Registrá los nombres visibles en `labels`.
- En `ui/preview.js`, conectá el componente real en `mount`. Usá el contenedor y el estado de esa instancia. La comparación monta varias instancias simultáneas. El catálogo nunca inicia el motor 3D.
- En `ui/stories.js`, definí los casos con ID estable, nombre, resultado esperado y valores que difieren de los predeterminados. La primera entrada alimenta la vista general. Ejemplo para la ficha de botón, dentro de su lista de casos.

```js
story("vender", "Venta", "La acción de venta usa el tono de peligro.", {
  label: "Vender", icon: "coin", tone: "danger"
})
```

- En `tools/stories.cjs`, agregá las comprobaciones de comportamiento para la ficha. El recorrido toma todas las historias del registro y falla si encuentra una ficha sin prueba. Usá `tools/system.cjs` para los recorridos que combinan varias interacciones.

### Agregar un patrón del juego

1. Definí la plantilla en `ui/game.js`. Escapá cada texto del usuario y reservá los argumentos terminados en `Html` para fragmentos internos confiables.
2. Usá `define` en `ui/patterns.js` para registrar controles, guía, estados y resultados esperados juntos. Cada ID de caso forma parte de un enlace.
3. Montá la plantilla en `ui/pattern-view.js`. Cada tarjeta usa Shadow DOM para aislar los estilos y los ID. El archivo `ui/pattern-view.css` adapta el encuadre y el montaje al catálogo.
4. Probá los cambios en `tools/stories.cjs` y en el flujo real. Para sumar una pantalla, agregá la entrada a `ui/screens.js` y la ruta de demo en `index.html`.

## Verificación

Con Node 22.18+ o 24 y Playwright instalado según el [README](../../README.md), mantené el servidor activo y ejecutá las pruebas desde la raíz.

```sh
node tools/tokens.mjs --check
node tools/system.cjs
node tools/stories.cjs
node tools/screens.cjs
node tools/labs.cjs
node tools/habitat.cjs
node tools/levels.mjs
node tools/mobile.cjs
node tools/smoke.cjs
```

Para actualizar los recursos después de cambiar una pantalla o un modelo, ejecutá desde la raíz y revisá las imágenes modificadas antes de versionarlas.

```sh
node tools/screens.cjs http://127.0.0.1:3000/ --write
node tools/screens.cjs http://127.0.0.1:3000/ --write --screen=inicio,metas,victoria,carta
node tools/object-sprites.cjs
```

Las capturas se generan en Chromium a 390 × 760 y verifican cada destino. La simulación, las animaciones y las variantes visuales pueden producir diferencias entre capturas. Las pruebas comprueban estados y elementos visibles, sin comparación automática píxel por píxel.

Para identificar usos pendientes, ejecutá `node tools/inventory.mjs`. Con `--json` obtenés archivo, línea, columna y fragmento por coincidencia. El relevamiento estático incluye definiciones, plantillas y recursos generados. Puede contar coincidencias en comentarios y omitir elementos construidos dinámicamente. No mide el porcentaje de migración.

## Límites actuales

La galería de pantallas verifica composiciones completas. La migración de cada plantilla es gradual. Quedan fragmentos HTML y estilos locales en el mapa, los paneles de gestión y algunos modales. Los materiales 3D, las reglas de simulación y el guardado tienen sus propios registros. El verificador de tokens cubre los colores hexadecimales y RGB de las hojas de estilo de producto. No cubre los colores internos de texturas, SVG o materiales de Three.js.
