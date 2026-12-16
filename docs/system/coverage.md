# Mapa de cobertura

[Volver al plan](README.md) · [Playbooks](playbooks.md)

Este mapa agrupa el alcance por entregas. La fase 0 lo expande a una fila por uso real, incluidas excepciones, rutas secundarias y herramientas. Los nombres de destino son propuestos. Ninguna fila se considera migrada por aparecer aquí.

## Superficies

| ID | Origen actual o flujo | Destino y piezas reutilizables | Verificación de salida |
|---|---|---|---|
| U01 | Carga, indicadores, `renderHud`, `renderSpeed` | AppShell, SafeArea, ResourceStat, GoalProgress, SpeedControl, PauseButton, LoadingState | Valores grandes, pausa que conserva velocidad, recursos lentos y error recuperable |
| U02 | `mnav`, `menuZoo`, `menuMas`, atajos y menú contextual | NavigationBar, ActionList, MenuItem, KeyHint, ContextMenu | Misma intención desde teclado, teléfono o escritorio |
| U03 | `renderTray`, `renderCat`, `tileHtml`, filtros y terreno | ToolTray, FilterBar, ItemTile, Price, LockBadge, PlacementBar, UndoButton | Una opción, catálogo largo, bloqueado, saldo insuficiente, deshacer |
| U04 | `renderSheet`, necesidades, alertas sobre animales, editar y mover | CorralSheet, NeedRow, AnimalGroup, StatMeter, EditActions, WorldMarker | Ficha, selección y objeto concuerdan. Confirmación fuera del corral en móvil |
| U05 | `showModal`, `dHead`, `confirmAction`, avisos y ayuda | Dialog, BottomSheet, DialogHeader, ActionBar, Toast, Tooltip, EmptyState, ErrorState | Cierre, foco de retorno, confirmación, scroll y estados simultáneos |
| U06 | `showMoney`, `sparkHtml`, `showPeople`, `showBetter`, `showAnimals` | Metric, Trend, Sparkline, BarChart, StackedBar, Legend, DataTable, PriceStepper | Valores formateados, pérdidas, múltiples escalas, coincidencia con saldo |
| U07 | `showMenu`, `showIntro`, `renderCoach`, victoria, derrota y objetivos | LevelMap, LevelNode, ObjectiveList, CoachStep, StarRating, ResultDialog | Recorrer 20 niveles, desbloqueo, recompensas y reanudar |
| U08 | `showShop`, cartas, eventos, paquetes y cosméticos | OfferCard, TicketPrice, PurchaseDialog, CardDeck, EventBanner, Countdown | Compra única, falta de tickets, objeto adquirido y evento vencido |
| U09 | Ajustes, ayuda, créditos y modo foto | SettingsRow, Switch, ThemePreview, PhotoToolbar, CapturePreview, SaveResult | Texto grande, sonido, salida, descarga y alternativa si falla |
| A01 | `gen.html`, `viewer.js`, `lab.css` | ViewerShell, SpeciesStrip, CameraControls, PoseControls, VariantControls | 22 especies, navegación, animación, cría y variante nueva |
| A02 | `corrales.html`, `objetos.html` | SceneGallery, PenSelector, PropCard, LabelOverlay | Misma ficha y escala que los registros de mundo. Sin cargar una partida |
| A03 | `tools/`, `docs/new-animal.md`, sprites, Blender y generación | AssetManifest, PreviewScene, verificador y generadores de recursos | Nueva especie siguiendo la guía, sin claves faltantes ni rutas privadas |

## Sistemas y contenido

| ID | Origen actual | Destino propuesto | Invariante |
|---|---|---|---|
| G01 | `SP`, `SPEC`, `ORDER`, `rigs`, `SHOULDER`, `ager.js` | Índice de especies que vincula reglas, ficha visual, animaciones, edad, hábitat y textos por ID | Una especie puede usar GLB o generador. La simulación no necesita cargar ninguno |
| G02 | `TOOLS`, `DECO`, `ITEM`, `PATHS`, `TER`, `TABS`, `SECS`, `FIXK`, `SVCT` | Catálogo de herramientas, terreno, servicios, caminos, objetos, acciones y reglas de ubicación | Misma consulta en arrastre, toque, hover, reparación automática y confirmación |
| G03 | Ingresos, costos, tickets, entradas, fama, belleza y cuidadores | Balance económico, cálculos puros y registro de transacciones | Especificar monedas, tasas, redondeo, devoluciones y qué puede deshacerse |
| G04 | `problemsOf`, cuidado, hambre, sed, limpieza, clima, población y visitantes | Sistemas de bienestar, compatibilidad, servicio, movimiento y necesidades | Con igual tiempo simulado y semilla, misma evolución independiente del FPS |
| G05 | `LEVELS`, `FREE`, `CARDS`, `PACKS`, `SKIN`, tutorial y eventos | Datos declarativos y registro permitido de predicados y efectos | Objetivos alcanzables, recompensas idempotentes y referencias existentes. Los textos no determinan reglas |
| G06 | `S`, `makeStore`, `saveS`, `demoStore`, historial y deshacer | Sesión, esquema versionado, adaptadores local/remoto/memoria y migraciones | Continuidad de `zoorito-v5-`, separación de demo, conflicto entre pestañas, fallos de cuota y restauración |
| W01 | `buildWorld`, `rebuildTiles`, caminos, cercos, agua y luz | Recetas de terreno, MaterialLibrary, TerrainLayer, FenceLayer, WaterLayer, LightingPreset | Unidades de mundo consistentes y recursos compartidos con ciclo de vida explícito |
| W02 | `habitat.js`, `dress`, `revealAnimals`, decoración y objetos de cuidado | BiomeRecipe, PropFactory, PlacementPolicy, OcclusionPolicy | Sin saltos al girar. Prioridad de lo comprado. Ninguna decoración tapa al animal ni la vista previa |
| W03 | `animals.js`, `sculpt.js`, `coats.js`, `imported.js`, `finish.js` y animación del juego | ActorFactory, RigAdapter, MaterialRecipe, PoseController, GrowthStage | Pies en el suelo, escala, pivote, silueta, crías, materiales y descarte de recursos |
| W04 | Cámara, raycasting, punteros, selección, arrastre, rotación, teclas y foto | CameraRig, InputMap, GestureController, Picking, PlacementPreview | Pinza cancela construcción. UI consume el gesto antes que el mapa. Pérdida de foco no compra |
| W05 | `tick`, audio, efectos, partículas, visitantes, sombras y calidad | GameClock, RenderLoop, AudioCues, EffectsPool, QualityProfile | Sin fugas, reproducción duplicada ni efectos que cambien la economía. Pausa comprobable |

## Trabajo transversal obligatorio por fila

1. Localizar consumidores en las cuatro entradas, incluidas plantillas de texto, SVG incrustados, estilos inline, atajos y rutas de error. Identificar la parte reutilizable y la parte del dominio.
2. Registrar contrato, ejemplos, versión, selector de datos, estados, accesibilidad, traducciones, formatos y unidades. Preservar nombres de guardado, URL y selectores de prueba o migrarlos explícitamente.
3. Conectar una ruta piloto. Comparar con la referencia, medir, migrar consumidores restantes y retirar el legado de esa fila. Evitar una librería paralela sin adopción.
4. Ejecutar pruebas cruzadas. Un cambio en especies llega a laboratorio, galería, miniatura, catálogo, corral y progreso. Un cambio en un objeto llega también a ayuda, reparación y reembolso.

## Plantilla para el inventario ejecutable

Una fila de ejemplo para iniciar el registro. El esquema final debe permitir varias rutas por consumidor y registrar la relación entre componentes padres e hijos.

| Campo | Ejemplo |
|---|---|
| ID y grupo | `care.water.sheet` · U04, G02, W02 |
| Origen y entrada | `index.html` · `renderSheet → data-pfix → setTool → showPend` |
| Dependencias | `o:agua`, precio, ícono, regla de suelo, modelo y mensaje de sed |
| Destino | NeedRow → PlacementBar → PlaceItem |
| Pruebas | Sin saldo, ocupado, cancelar, confirmar, doble toque, deshacer y recargar |
| Dueño y estado | UI + juego · pendiente de caracterización |
| Retiro | Eliminar el precio o la validación local cuando todos los puntos de entrada usen el contrato |
