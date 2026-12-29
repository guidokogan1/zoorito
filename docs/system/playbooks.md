# Playbooks de componentes y recetas

[Volver al plan](README.md) · [Cobertura](coverage.md)

Las fichas interactivas disponibles se describen en la [guía de edición](implemented.md). El resto de este documento contiene contratos propuestos. Los ejemplos ilustran la API objetivo. Cada pieza tendrá su propia ficha junto al código y una página generada en el catálogo.

## 1. Qué contiene cada ficha

| Archivo propuesto | Qué debe responder |
|---|---|
| `contract.js` | ¿Qué props, valores por defecto, unidades, eventos y combinaciones inválidas tiene? Tipos verificables y validación de datos externos |
| `index.js` | ¿Cómo se crea, actualiza y destruye? ¿Quién posee el estado? |
| `recipe.css` o `recipe.js` | ¿Qué tokens usa? ¿Qué capas, materiales o recursos consume? |
| `examples.js` | ¿Cómo se ve en funcionamiento normal, límites, error, carga, bloqueo y pantallas chicas? Ejemplos deterministas con datos ficticios |
| `test.*` | ¿Qué garantiza? Pruebas de interacción, accesibilidad, integración y costos relevantes |
| `PLAYBOOK.md` | Cuándo usar, cuándo evitar, composición recomendada, contenido, usos reales, responsable, cambios incompatibles y cómo ampliarlo |

El catálogo deriva las tablas de props del contrato y los ejemplos de la misma implementación del juego. Los controles de edición se derivan de tipo, rango y opciones. Para el mundo se suman cámara, semilla, luz, animación, escala y límites de geometría. Las piezas sin sentido visual se documentan con entradas, salidas y casos reproducibles.

## 2. Tokens y recetas

Una sola fuente tipada y versionada, con alias y generación reproducible. CSS consume propiedades personalizadas y JS consume módulos derivados. Ambos llevan huella de la misma fuente. Probar que regenerar no deja diferencias. Los valores siguientes son ejemplos a confirmar contra el inventario.

| Nivel | Ejemplo | Regla |
|---|---|---|
| Primitivo | `color.honey.400 = #ffd264`, `space.2 = 8px` | Sólo se define acá |
| Semántico | `action.primary.surface → color.honey.400`, `control.gap → space.2` | Expresa una función y tiene pareja de texto o ícono legible |
| Componente | `button.primary.fill → action.primary.surface` | Existe si hace falta poder cambiar esa pieza independientemente |
| Receta | `button.compact` combina fuente, radio, espaciado y tamaño de ícono | Combina decisiones sin duplicar valores |
| Contexto | Entrada táctil, alto disponible, texto grande, contraste y movimiento reducido | Resuelve adaptaciones mediante reglas comunes, sin bifurcar cada pantalla |

**Familias que hay que cubrir.** Paletas, superficies, texto, bordes, estados y foco. Tipografía y números tabulares. Espaciado, radios, tamaños, elevación, orden de capas, zonas seguras y puntos de corte. Duración, curva, distancia de gesto y respuesta háptica cuando exista. Colores de series, patrones, grillas y formatos. Para 3D, separar unidades físicas, parámetros artísticos y perfiles de calidad. Un segundo de simulación no depende de la duración de un efecto CSS.

Los puntos de corte usados por JS y las media queries se generan desde la misma definición. No asumir que `var()` funciona dentro de la condición de una media query. Para colores de Three.js, documentar origen sRGB, conversión y espacio de salida.

## 3. Button, IconButton y ButtonGroup

**Implementado hoy** (`look-test/ui/components.js`): `Button({label, icon, iconOnly, size: "compact|regular|large", tone: "primary|secondary|danger|ghost", disabled, onClick})`, `IconButton` y `ButtonGroup({label, items, size, onSelect})`. La tabla y los ejemplos de abajo describen la API objetivo (`intent`, `onPress`, `busy`, `width`): no existen en el código todavía. Al migrar, el nombre actual manda hasta que el cambio se haga entero.

**Receta visual v3** (`look-test/ui/button.css`, capa `v3`). Un solo botón: material mate redondeado con un labio sólido abajo, sin brillo ni degradado. Tres tamaños (`compact` 36, `regular` 44, `large` 56 px de alto) y cuatro tonos. Los botones con clase legacy se pintan con la misma receta mientras se migran: sin clase y `.wide` son secundario, `.go` primario, `.danger` peligro, `.ghost` fantasma, `.mini` compacto y `.go.wide` grande. No agregues clases nuevas de botón: usá `Button` y elegí tono y tamaño. Los colores salen de los tokens `btn-*` y la geometría de las variables `--btn-*` de la receta.

**Usar** una acción primaria para avanzar, una secundaria para otra opción y una destructiva para una operación con consecuencias. Para navegación usar enlaces. Para seleccionar un valor persistente usar un control de selección.

| Prop | Valores y comportamiento |
|---|---|
| `label` | Texto visible resuelto. Obligatorio para Button |
| `intent` | `primary / secondary / quiet / destructive`. Por defecto `secondary` |
| `size` | `compact / regular / large`. Por defecto `regular`. Compacto reduce el dibujo y conserva al menos 44 × 44 px de interacción táctil sin superposición |
| `icon`, `iconSide` | ID registrado y posición `start / end`. IconButton exige nombre accesible |
| `disabled`, `busy`, `disabledReason` | Bloquear activación repetida. Explicar impedimentos importantes sin depender de hover |
| `width` | `content / fill`. El contenedor decide el reparto |
| `onPress` | Emite intención una vez, también con teclado. Nunca debita saldo |

```js
Button({ label: t("care.water"), icon: "trough", size: "compact",
  onPress: () => selectTool("o:agua") })

ButtonGroup({ label: t("game.speed"), mode: "single", size: "compact",
  value: speed, options: speedOptions, onChange: requestSpeed })
```

**Estados de catálogo.** Normal, foco visible, presionado, deshabilitado, ocupado, icono solo, texto largo y texto grande. ButtonGroup distingue acciones independientes de selección única. Si la velocidad es cero, volver a tocar pausa recupera la velocidad anterior. Probarlo con teclado y táctil. Los controles en diálogo recuperan foco al cerrar.

## 3b. Dialog

`Dialog({title, kicker, tone, body, actions, closable, size})` in `look-test/ui/dialog.js`, styled by `look-test/ui/dialog.css` (layer `v3`). It is the only way to build a modal: one surface, one header, one action footer. Do not write `<div class="dlg">`, `.rib` or `.df` for new screens.

| Prop | Behavior |
|---|---|
| `tone` | `calm` (default), `win` (honey header, centered), `warn` (tomato header). The tone only recolors the header |
| `kicker` | One short line above the title (level name). Optional |
| `body` | HTML string. Use plain `<p>` and the existing lists; no nested cards |
| `actions` | Up to 3 buttons: `{id, label, tone: "primary|secondary|danger|ghost", icon, iconOnly, closes}`. List the primary one last: it ends on the right on desktop and on top on phones |
| `closable` | Adds the `x` button (`.x.dx`). Turn it off for result screens that must choose a path |
| `size` | `s` 360, `m` 420, `l` 560 px (tokens `dialog-s/m/l`) |

Per-device recipe, no feature code involved: `data-device="compact"` renders a bottom sheet with a grab handle, rises from the bottom and stacks the actions full width; medium and expanded render a centered card that pops in. With three actions the footer stacks on every device.

```js
showModal(Dialog({
  title: "¿Reiniciar el nivel?", size: "s",
  body: "<p>Perdés el avance de esta partida.</p>",
  actions: [
    { label: "Cancelar", tone: "ghost", closes: true },
    { id: "confirmAction", label: "Reiniciar", tone: "danger" },
  ],
}))
```

Wire handlers by `id` after `showModal`, and call `bindDlg()` so `.dx` buttons close. Migrated so far: Confirm, LevelWin, LevelFail, EventCard (kicker = card heading, icon and reward line in a `.zu-event` body, one primary `#cGo`; `malo` uses the `warn` tone). Legacy `.dlg` modals still render and are moved one by one. Actions render through `Button`, so they take `icon` and `iconOnly` like any button; an icon-only action shows its label as a tooltip with a mouse.

## 3c. Dialog parts and primitives

All in layer `v3`. Dialog parts live in `look-test/ui/dialog.js` (styles in `dialog.css`); primitives in `look-test/ui/primitives.js` (styles in `primitives.css`). Every one is re-exported from `ui/game.js` as `UI.*`.

| Piece | Use it for | Contract |
|---|---|---|
| `Dialog({sections})` | A modal with several blocks | `sections: [{title?, body}]`; falsy entries are skipped, so `cond && {…}` works. Body padding moves to each section |
| `DialogStat({value, label, leading, trailing})` | The one number a modal is about (Plata, Visitantes, Animales) | One per modal, first. `leading` is a face or icon, `trailing` a sparkline or stars |
| `DialogList(rows)` | Rows that each point somewhere | `{html, status: "info"|"bad", actionHtml}`. The action is an `IconButton` (`goBtn` in index.html) |
| `Badge({count, label, max})` | A count on an icon button | Hidden at 0. Same look as the bell `.bdg` |
| `Meter({label, value, max, detail, status})` | A level against a target (pen gauges, Belleza) | `status` defaults from the ratio (full good, half warn, else bad). Call `paintMeters(root)` after inserting: width is set from JS, never inline `style` |
| `Banner({text, icon, status, actionHtml})` | A note inside a modal or sheet | Replaces `.dnote`. `text` is trusted HTML |
| `Chip({id, label, icon, selected, count})` | Filters and tabs inside a modal (Tienda) | `aria-pressed`; wire clicks on `[data-chip]` |
| `createToast(el)` | The transient line under the HUD | `show(text, {ms, status, action})`, `hide()`, `pinned` while `ms` is 0. `action` is one element (an `IconButton`, usually Deshacer) and makes the toast clickable while open. `say()` in index.html wraps it |
| `.zu-switch` (`Toggle` in game.js) | On/off settings | `role="switch"`, `aria-checked` |
| `.zu-menu-row` (`Menu` in game.js) | Menu lists | Icon, label, optional detail on the right |

All migrated: Plata, Belleza, Avisos, Animales, Visitantes, Mis zoológicos, Tienda, Ajustes, foto, Menú, objetivos e intro de nivel. No `.dlg`, `.rib`, `.dsec` or `.dnote` markup is left in game code.

## 3d. Terreno: lotes y corrales sobre caminos

**Herramienta.** Terreno vive en el dock con las demás herramientas (`dockTabs` en `index.html`), sólo en niveles con `land`. Abre `renderLand`, que reemplaza el dock por una barra `.zu-land` (estilos en `ui/land.css`, capa `v3`). En el mapa cada lote a la venta lleva un cartel (`Button` compacto con el precio, `.zu-lot-sign`) y los lotes bloqueados que lindan con uno a la venta muestran un candado. Los carteles se posicionan desde JS en `placeLandSigns`, como las etiquetas de grupo.

**Lotes.** `land.js` parte el área comprable en lotes de `LOT_SIDE` = 12 × 12 casilleros (24 × 24 m, 576 m²), anclados en 0,0 y recortados contra `limits`, así que el borde puede dar lotes de 12 × 6. Doce entra justo en las franjas del modo libre (24 a cada lado y 36 al norte) y un lote menos un casillero de margen deja un corral de 10 × 10 (400 m²), donde entra una pareja de 15 de las 21 especies. Un lote está a la venta si algún casillero libre linda con terreno propio; si no, está bloqueado. El precio es `lotPrice(m², m² ya comprados)`: el mismo costo total que la compra por casillero de antes, redondeado a 5. Comprar escribe cada casillero en `landCells`, así que las partidas viejas siguen valiendo y un lote a medio comprar cobra sólo lo que falta.

**Terreno sin fin (modo libre).** `land.endless` en `FREE` enciende `frontier.js`: el área comprable (`land.reach`) crece 16 casilleros más allá de lo comprado hacia los lados y al fondo; la entrada queda siempre abajo. Los lotes pasan de 4 a 8 y a 16 casilleros de lado (`SIDES_BY_BOUGHT`), y el precio por casillero deja de subir a los 3.120 comprados. El tope real es `MOST_CELLS` (40.000 casilleros) u 80% del peso máximo de una partida, lo que llegue antes: ahí no quedan lotes y la barra lo dice. Las arboledas (`grovesOver`) son siempre las mismas para cada lugar, se ven antes de comprar y pasan a la decoración con `wild: 1`, sin reintegro.

**Zoo enorme.** `big-save.js` guarda en formato 6 sólo si el zoo pasa los límites viejos; el resto sigue en 5, byte por byte. `land-view.js` dibuja del suelo y los cercos sólo los bloques a la vista (las mallas originales guardan los datos y no están en la escena), `far-view.js` junta animales y cosas con figuras livianas cuando la cámara se aleja, `herd-pace.js` reparte el movimiento por corrales y `yard.js` evita las búsquedas lineales durante `refresh`. `reserve` agranda las mallas: una malla nueva por casillero va en `GROUND_ROOM` o `FENCE_ROOM`.

**Terreno limpio.** Al comprar, el sendero exterior que quedaba adentro del lote desaparece. Si una puerta de corral, un camino o un puesto dependían de ese tramo, `reconnect` conserva sólo los casilleros del viejo borde necesarios para volver al sendero nuevo.

**Corral sobre caminos.** `penPlan` (con `penSite`) deja dibujar un corral encima de un camino: sólo bloquean terreno ajeno, otro corral y decoración que no sea `where: 'any'`. La vista previa pinta en rojo los tramos que se quitan y en verde los que se agregan; al confirmar se quitan con su reintegro y, si algún tramo cortado dejaba de llegar al sendero exterior, `reconnect` lo rodea por el borde del corral. Si no hay por dónde, el corral no se puede poner (`cut`).

**Agrandar, estirar y mover.** Las tres usan la misma regla que un corral nuevo: `sitePlan(c0, r0, w, h, corral)` ignora el propio corral, quita los caminos que pisa con reintegro y los rodea con `reconnect`. Al estirar o mover, el contorno y los tramos rojos y verdes se ven antes de soltar (`showFootprint`). Agrandar los muestra al pasar el mouse por el botón; en pantalla táctil, si pisa caminos, el primer toque los muestra y el segundo confirma. Agrandar cobra los m² agregados al mismo precio por casillero que estirar un borde (`growCost`). Todo pasa por `doAct`.

**Corral en el lote.** Después de comprar, la barra ofrece "Poner un corral acá": un corral que llena el lote menos un casillero de margen, con la puerta del lado que pide menos camino nuevo (`lotPen`), y abre la ficha del corral. Comprar, el corral del lote y el corral sobre caminos pasan por `doAct`, así que Deshacer los revierte.

**Piso del corral nuevo.** La ficha de un corral vacío ofrece primero "Llenar de …" (`fillPen` en `index.html`): pinta de una todo el corral, menos el agua, con el piso que más pide la especie que ya vive ahí, o la única especie que ofrece el nivel, o pasto. Cobra `FLOOR_TILE_PRICE` por casillero, pasa por `doAct` y avisa con un toast que trae Deshacer (`sayUndo`). Después la acción principal pasa a "Traer animales". La herramienta de pintar queda para el detalle: un arrastre que empieza adentro de un corral nunca mueve la cámara, y uno que empieza afuera (o a un casillero del borde) se engancha al corral donde entra (`penNear` y `line.seek`).

**Cartas.** Una carta automática espera a que el jugador esté quieto (`cardIdle`): sin herramienta, sin arrastre, sin ficha, catálogo ni diálogo abiertos, `cardIdleSeconds` sin tocar la pantalla y `cardGapSeconds` desde la anterior (`content/events.js`).

## 3e. Puertas de corral

**Modelo.** Cada corral tiene `gate` (`{side, i}`: lado N/E/S/W y casillero sobre ese lado) y, si es grande, puede tener `gate2`. Todo lo puro vive en `pens.js`: `penGates` lista las válidas, `fenceRuns` abre un hueco por puerta, `gateSlots(pen, canUse)` devuelve los bordes libres cuyo casillero de afuera cumple `canUse`, `fitSecondGate` acomoda la segunda al achicar o mover. Un corral nuevo no trae puerta: `syncGates` (en `rebuildFences`) se la pone mirando a un camino pegado o, si no hay, al camino más cercano (`defaultGate` con distancia). El cerco no se dibuja en ese casillero; la hoja es un `Group` propio (`gateMesh`) que gira sobre la bisagra hacia adentro.

**Grande y precio.** `isLargePen`: desde `LARGE_PEN_M2` (1000 m², `scale.js`), el corral de jirafa, rinoceronte, oso o elefante. La segunda puerta cuesta `SECOND_GATE_PRICE` (50, `content/economy.js`) y se compra una sola vez por corral.

**Mover puerta.** En el pie de la ficha, `IconButton` `puerta` (Mover la puerta) y, si `canAddGate`, `puertaMas` con su `Price`. Al tocarlo se cierra la ficha, la barra `.zu-land` dice qué hacer y el mapa marca con discos los bordes válidos: los que dan a un camino o a tierra libre que llega a uno (`gateReach`). La puerta elegida va en ámbar y la otra en verde; tocar la otra la elige. Tocar un disco mueve (o compra) dentro de `doAct`, así que Deshacer la vuelve. La ficha se reabre un instante después para que el toque no caiga sobre ella.

**Quién la abre.** La gente del equipo camina por `findRoute` hasta el casillero de afuera, espera que la hoja se abra (`GATE_HOLD`), entra, trabaja, sale y la cierra. Una fuga deja abierta la puerta por la que salió el animal (`b.gateOut`) hasta que lo atrapan. Los visitantes sólo pisan caminos, así que nunca cruzan una puerta. La forma de la partida no cambió: `gate2` es un campo opcional y no hace falta migrar.

## 4. Icon, Sprite y Cost

- `Icon({name, size, tone, decorative, label})` resuelve un ID con viewBox original, variantes, fuente y licencia. Normalizar los dos registros actuales `GI` e `ICON` sin perder proporciones ni créditos. Rechazar IDs inexistentes al validar. Un ícono decorativo se oculta del lector.
- `Sprite({assetId, variant, fit, alt, fallback})` usa el manifiesto de miniaturas. Probar recorte, fondo, recurso ausente y carga lenta. Una tarjeta de catálogo no crea un renderer 3D.
- `Cost({amount, currency, unit, affordability, format})` recibe el valor calculado. Mostrar gratis, costo unitario, tickets, falta de saldo y reembolso de forma distinguible. No recalcula reglas ni infiere la moneda por color.

**Composición.** Un botón con costo usa una posición para contenido secundario no interactivo. No anidar botones. Para agregar un ícono, registrar el recurso, generar su miniatura de catálogo, verificar contraste, nombre y licencia y ejecutar la búsqueda de usos.

## 5. Gráficos componibles

Construir las piezas de abajo hacia arriba. Primero el saldo histórico y el reparto de ingresos de Plata. La primera implementación puede usar SVG para series cortas y DOM para tablas. Evaluar Canvas sólo si perfilar justifica la complejidad.

| Pieza | Props principales | Responsabilidad |
|---|---|---|
| `ChartFrame` | title, description, ranges, emptyState, summary | Título, unidades, tamaño adaptable, resumen y espacio para tabla |
| `Scale`, `Axis`, `Grid` | domain, range, ticks, formatter, orientation | Traducir valores a coordenadas y evitar etiquetas encimadas |
| `BarMark`, `LineMark`, `PointMark`, `Band` | series, x, y, colorRole, pattern, baseline | Geometría, sin conocimiento del zoológico |
| `Legend`, `Tooltip`, `DataTable` | series, activeKey, format, onSelect | Misma selección y mismos datos para foco, toque y lectura |
| `BarChart`, `StackedBar`, `Sparkline`, `LineChart` | data, keys, valueFormat, orientation, stack, interaction | Recetas que componen las piezas anteriores |
| `Progress`, `Meter`, `Distribution` | value, target, thresholds, label, status | Objetivos, ocupación y bienestar con texto explícito |

```js
const report = selectIncomeBySource(state, period)
BarChart({ title: t("income.bySource"), data: report.rows,
  categoryKey: "label", valueKey: "rate", orientation: "horizontal",
  valueFormat: "coinsPerSecond", baseline: 0, showTable: true })
Sparkline({ data: selectBalanceSeries(history), x: "simTime",
  y: "balance", valueFormat: "coins", summary: report.balanceSummary })
```

**Reglas.** Un saldo es una cantidad y el ingreso por segundo es una tasa. Nunca compartir un eje entre ambos. Las barras incluyen cero y distinguen pérdidas. Los porcentajes apilados requieren denominador positivo. Distinguir cero de dato ausente, no interpolar huecos silenciosamente y separar base, bonificaciones y neto. Mantener precisión hasta el formateo. El color no puede ser la única clave.

**Pruebas.** Lista vacía, un valor, toda la serie igual, negativos, huecos, textos largos, picos y categorías numerosas. Tabla y gráfico deben coincidir con el selector. Probar foco, toque, rotación y 320 px. Muestrear por tiempo de simulación, limitar historial, suspender trabajo oculto y garantizar que abrir el gráfico no modifica la economía.

## 6. Del átomo al flujo de cuidado

| Pieza | Recibe | Emite o produce |
|---|---|---|
| `NeedRow` | animalCount, needId, severity, message, availableActions | Elegir una acción por ID. Singular y plural probados |
| `ItemTile` | itemId, name, sprite, cost, lockedReason, selected | Selección. Nunca compra al navegar |
| `PlacementPolicy` | estado, itemId, corralId, baldosa | Permitido, motivo, huella y costo |
| `PlacementPreview` | candidatos válidos, selección, recurso, orientación | Marcas con contraste y un solo objeto provisional |
| `PlacementBar` | nombre, precio, validez, motivo | Confirmar o cancelar. En móvil conserva visible la baldosa |
| `PlaceItem` | ID de operación, objeto, destino | Revalidación, débito, evento y datos para deshacer |

**Casos obligatorios.** El mismo bebedero desde la guía, desde la necesidad y desde el catálogo. Probar saldo que cambia durante la selección, segundo dedo, toque repetido, cancelación, rotación, objeto ocupado y partida migrada. La vista previa y el objeto definitivo usan la misma transformación. El cierre libera recursos y manejadores.

## 7. Recetas del mundo y generadores

| Receta | Campos editables | Qué puede generar |
|---|---|---|
| Material | ID, paleta, textura, rugosidad, escala UV, calidad | Madera, piedra, tela y sus variantes compartidas |
| Prop | Modelo o receta, materiales, pivote, escala, huella, colisión, anclajes, LOD | Objeto de catálogo, miniatura, fantasma de colocación y objeto definitivo |
| Biome | Terrenos, densidad, bordes, candidatos, mínimos de espacio, prioridades, semilla | Suelo y vegetación, estructuras y variantes de escena |
| Animal | ID, proveedor, rig, medidas, variantes, etapas, poses, sonido y reglas de bienestar referenciadas | Actor de juego, ficha, miniatura y vista de laboratorio |
| Nivel | ID, mapa inicial, objetos permitidos, objetivos, recompensas y tutorial | Nodo de mapa, introducción, objetivos, guía y resultados |
| Indicador | Selector, unidad, formato, umbrales, ícono, representación | KPI del HUD, detalle, barra, serie, alerta y tabla |

**Ejemplo de extensión.** Para un bebedero de piedra con idéntica función, agregar una variante visual de Prop que reutilice la política, anclaje y acción del bebedero. Si cambia su capacidad, crear una definición de objeto con su balance explícito. No duplicar el flujo de compra. Para un nuevo animal, seguir la [guía de producción](../new-animal.md) y validar escala, animaciones y créditos.

**Herramientas previstas.** Un generador de componentes crea contrato, ejemplo, receta, prueba y playbook. Otro generador crea fichas de contenido con ID único y referencias verificadas. Ambos ofrecen vista previa de diferencias, se niegan a sobrescribir archivos de autor y producen índices reproducibles. El catálogo lista los consumidores reales de cada token, componente y recurso. Los archivos generados llevan aviso y se regeneran desde sus fuentes.
