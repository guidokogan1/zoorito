# Inventario de UI (fase 0)

Fecha: 21/12/2026. Es la foto del "antes": cada pantalla del juego, qué tiene roto y contra qué la vamos a medir. La reglas viven en `docs/ui-handbook.md`, el plan en `docs/ui-plan.md`.

## Cómo se saca

```bash
node tools/ui-baseline.cjs http://127.0.0.1:5420/ <carpeta>
```

- **Qué hace:** recorre 31 estados en tres tamaños (390, 768 y 1440), saca una captura de cada uno y escribe `report.json` con el detector de roturas.
- **Para un solo estado:** se pasa un filtro como tercer argumento, por ejemplo `cat-,dlg-win`.
- **Las hojas de contacto del "antes"** están en `docs/ui-baseline/antes-390.jpg`, `antes-768.jpg` y `antes-1440.jpg`.

## Pantallas y estados

| Grupo | Estados capturados |
|---|---|
| Mapa | `map` y las pestañas del mapa: `hub-zoo` (Mis zoológicos), `hub-guide` (Guía de especies), `hub-shop` (Tienda) |
| Antes de jugar | `intro-1` y `intro-2` (nivel 1); `intro-boss-1` y `intro-boss-2` (nivel 10, nivel complejo) |
| Partida | `play` (nivel 1), `play-boss` (nivel 10), `pen-sheet` (hoja del corral) |
| Catálogo | `cat-corral`, `cat-piso`, `cat-cuidado`, `cat-animales`, `cat-caminos`, `cat-servicios`, `cat-deco` |
| Ventanas | `dlg-goals`, `dlg-menu` (Resumen), `dlg-money`, `dlg-beauty`, `dlg-visitors`, `dlg-animals`, `dlg-staff`, `dlg-inbox` (Avisos), `dlg-settings`, `dlg-zoos`, `dlg-confirm`, `dlg-fail`, `dlg-win` |

### Lo que todavía no captura
- El menú contextual de un objeto.
- La pista de "te trabaste".
- El balance del día.
- Los toasts.
- El modo foto.
- La compra de terreno.

Se suman en la fase 4, cuando se rediseñe cada una.

## Lo que encontró el detector (93 estados)

| Problema | Cantidad | Distintos | Los principales |
|---|---|---|---|
| Botones de menos de 44 px | 141 | 20 | velocidad (1× y 3×) y pausa en todas las pantallas; la X de las ventanas (`.x.dx`), `#catX` y `#cx`; los chips de la tienda y del catálogo |
| Botón que es sólo ícono y no es universal (regla R6) | 190 | 30 | Avisos, Mapa, Reiniciar, Quitar, las 7 categorías de construir, Construir, Animales y Resumen del menú del celular, las pestañas del mapa |
| Cartel nativo del navegador (R8) | 52 | 19 | todas las tarjetas del catálogo tienen `title`, y por eso aparecían dos carteles a la vez |
| Texto partido | 15 | 7 | nombres de puestos ("Comida · Techo a dos aguas"), "Animales felices" y "Guía de especies" en el Resumen |
| Botones que se pisan | 2 | 2 | en el mapa a 390, el nodo 26 queda debajo de "Ir a Mi zoo" y de la pestaña Especies |
| Tamaños de letra en pantalla | 38 | | de 8,9 a 34 px. La meta es 7 |
| Tipografías | 2 | | Lilita One y Nunito: esto ya está bien |

### Errores del juego encontrados
- **La guía de especies no abría:** tiraba `dHead is not defined` desde que se borró esa función. Arreglado: ahora usa la ventana común.

### Lo que el detector no ve todavía
- Un botón cortado dentro de una barra que se puede desplazar, como el último botón de construir en la captura del 21/12: lo descarta porque la barra se desplaza.
- El contraste.

Se agregan en la fase 6.

### Lo que se ve a ojo en las hojas de contacto
- **Ventanas:** hay cinco estilos distintos de encabezado. Algunas tienen agarrador y otras no; algunas tienen la X arriba a la derecha y otras abajo.
- **Avisos:** la ventana abre encima del menú de abajo del mapa, que queda visible detrás.
- **Ganar:** la ventana es la única con rayos y estrellas 3D. Las demás son planas. Está bien que sea el momento grande, pero hoy no comparte material con el resto.
- **Mapa a 390:** "Ir a Mi zoo" tapa los nodos y las pestañas sin texto no se entienden.

## La galería

Ya existe: `look-test/system.html` ("Sistema de diseño · Zoorito"). Tiene historias por componente:

- **Indicadores:** recursos, objetivo, guía, aviso.
- **Navegación:** barra, menú, confirmación, ajustes, interruptor.
- **Hábitats.**
- **Economía.**
- **Partida:** inicio, objetivos, ganar, perder, eventos.
- **Controles:** botón, botón de ícono, grupo, precio.
- **Gráficos.**
- **Fundamentos:** íconos, tokens.

No se arma una segunda (regla R2: nada se pisa con una capa encima). La fase 1 y la fase 2 trabajan ahí.

**Componentes que el plan pide y la galería todavía no tiene:**
- CloseButton.
- ResourcePill (alto y ancho fijos).
- ItemCard con sus estados (elegida, bloqueada, sin plata, nueva).
- Tabs con texto.
- Tooltip propio.
- Stars.
- Progress.
- GoalRow.
- Window y Sheet como una sola pieza.

## Arte y referencias

Todo quedó guardado en la biblioteca de gusto del router (`taste/`), ordenado por estante.

**Packs CC0 y gratis** (fichas en `taste/refs/`):

| Pack | Licencia | Para qué sirve |
|---|---|---|
| `mdweller-match3-ui` | CC-BY | el más parecido a Royal Match, sobre todo la barra de arriba como paneles con cinta. Tiene marca de agua en la vista previa |
| `pzuh-cc0-game-gui` | CC0, vector | base para botones; se puede recolorear |
| `kenney-cc0-ui-and-map` | CC0 | esqueleto y kit de mapa, pero plano |
| `gdquest-rounded-icon-buttons` | CC0 | los botones redondos de la lista R6 |
| `almostmikhail-hyper-casual-ui` | CC-BY | guardado como contraejemplo: así se ve "trucho" |

**El riesgo grande:** no hay un fondo de mapa pintado CC0 de calidad. La recomendación es que el arte 2D de los packs vaya sólo a la capa de UI, y que el mapa siga hecho con nuestro 3D.

**Las referencias de gameuidatabase que mandó Guido:**
- Están anotadas en `taste/sources.md`, con su consigna: tomar la UI, no las ilustraciones.
- **No las pude leer:** el sitio pone un desafío de Cloudflare. Hay que capturarlas desde el navegador de Guido.
