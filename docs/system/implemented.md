# Guía de edición de Zoorito

[Plan](README.md) · [Alcance por sistema](coverage.md) · [Playbooks previstos](playbooks.md)

Desde la raíz del repo, serví la carpeta estática con Python 3.

```sh
python3 -m http.server 3000 --directory look-test --bind 127.0.0.1
```

Abrí [el catálogo](http://127.0.0.1:3000/system.html). Cada ficha incluye controles, un ejemplo copiable y una guía de uso y verificación. Podés compartir la dirección con su fragmento para señalar la misma ficha en otra instalación. Las propiedades editadas duran hasta cambiar de ficha, restablecer o recargar. Los cambios permanentes se hacen en los archivos de origen.

## Dónde editar

Las rutas de esta tabla son relativas a `look-test/`. La página de prueba carga las piezas del juego y sus propios datos de ejemplo. El juego nunca importa el catálogo.

| Ficha | Origen | Uso en esta entrega |
|---|---|---|
| [Tokens](http://127.0.0.1:3000/system.html#tokens) | `ui/tokens.js` | Tema base del juego, colores del laboratorio, tamaños táctiles y catálogo |
| [Íconos](http://127.0.0.1:3000/system.html#iconos) | `ui/icons.js` | Registro compartido. Conservá los ID de los dibujos de 24 y 512 unidades. La variante de 512 tiene prioridad |
| [Button](http://127.0.0.1:3000/system.html#boton) y [IconButton](http://127.0.0.1:3000/system.html#icono) | `ui/components.js` y `ui/components.css` | Guía del nivel, deshacer, acciones para resolver necesidades y confirmación |
| [ButtonGroup](http://127.0.0.1:3000/system.html#grupo) | Mismos módulos | Disponible para adopción. Admite acciones independientes y un callback por ID |
| [Price](http://127.0.0.1:3000/system.html#precio) | Mismos módulos | Tarjetas de construcción, incluidos mínimos y precios por tramo |
| [PlacementBar](http://127.0.0.1:3000/system.html#barra) | Mismos módulos | Confirmación táctil de cuidado, decoración y eliminación. El juego conserva el anclaje y los estilos de la barra inferior |
| [Sparkline](http://127.0.0.1:3000/system.html#linea) y [BarChart](http://127.0.0.1:3000/system.html#barras) | Mismos módulos | La línea se usa en Plata. Las barras están disponibles en el catálogo. Ambos aceptan una serie y una etiqueta |
| [Corral de prueba](http://127.0.0.1:3000/system.html#corral) | `content/care.js`, `content/economy.js`, `care-view.js` | Precio, compra, ubicación y consumo de objetos. La maqueta 2D usa las reglas de compra. Los modelos 3D se prueban en el juego y con `tools/habitat.cjs` |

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

En `ui/playbooks.js`, agregá una entrada en `pages` con grupo, título, ícono, descripción, propiedades, guía y casos límite. Registrá las etiquetas de campo y la llamada al componente real en `render` de `ui/catalog.js`. Usá datos ficticios y evitá montar el motor o acceder a partidas. Sumá la interacción a `tools/system.cjs`.

## Verificación y trabajo pendiente

Con Node 22.18+ o 24 y Playwright instalado según el [README](../../README.md), mantené el servidor activo y ejecutá las pruebas desde la raíz.

```sh
node tools/tokens.mjs --check
node tools/system.cjs
node tools/habitat.cjs
node tools/mobile.cjs
node tools/smoke.cjs
```

Para identificar usos pendientes, ejecutá `node tools/inventory.mjs`. Con `--json` obtenés archivo, línea, columna y fragmento por coincidencia. El relevamiento estático incluye definiciones, plantillas y recursos generados. Puede contar coincidencias en comentarios y omitir elementos construidos dinámicamente. No mide el porcentaje de migración.

Quedan por migrar controles del HUD, menús, paneles, pantallas de progreso, estilos locales, otros dominios de simulación, materiales y herramientas de autoría. El registro de especies, la persistencia y la política de distribución de los biomas conservan su implementación actual. El siguiente paso previsto es migrar velocidad y pausa manteniendo el foco, los atajos y el congelamiento de la escena.
