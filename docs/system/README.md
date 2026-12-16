# Zoorito · Plan de migración al sistema de diseño y juego

**Plan basado en `955ac40`.** Consultá la [guía de lo implementado](implemented.md) para conocer los nombres y contratos actuales. Las secciones siguientes describen el destino de la migración. El juego sigue funcionando con HTML, módulos ES, Three.js y un servidor estático.

[Mapa de cobertura y entregas](coverage.md) · [Playbooks y ejemplos de uso](playbooks.md)

## 1. Qué tiene que poder hacer quien edita Zoorito

| Quiero cambiar… | Único origen propuesto | Cómo compruebo el resultado |
|---|---|---|
| El color de todas las acciones principales | Token semántico `action.primary.surface` | Matriz de estados, contraste y pantallas que lo consumen |
| La densidad de los botones chicos | Receta `button.compact` | Catálogo con mouse, pulgar y texto grande |
| El dibujo de un ícono | Registro de íconos con ID estable | Galería en ambas escalas y búsqueda de usos |
| El costo del bebedero | `content/items/agua`, campo `price` | Tienda de construcción, previsualización, saldo, cancelar y deshacer |
| Cuánto tarda en vaciarse | Balance de cuidado en segundos de simulación | Avanzar tiempo en una partida de prueba con pausa, 1× y 3× |
| Dónde aparece el establo | Política de distribución de granja | Misma semilla, tamaños de corral distintos y cuatro giros |
| Cómo se ve la madera | Material compartido del mundo | Comparación de caminos, cercos y establo bajo distintas luces |
| Una estrella de un nivel | Definición del objetivo por ID | Probar progreso, premio y partida anterior |
| Un gráfico del resumen | Composición de gráfico + selector de datos | Probar ceros, pérdidas, historial corto y lector de pantalla |
| Una especie nueva | Ficha por ID con rasgos y referencias a recursos | Laboratorio, juego, miniatura, cría y compatibilidad de partidas |

**Prueba de éxito.** Una persona que no escribió el código puede hacer un cambio de la tabla desde un lugar documentado, ver quién lo consume y validarlo sin buscar y reemplazar valores en varias pantallas. Para los cambios frecuentes, medir el tiempo desde abrir el repo hasta ver el resultado. Comparar contra la línea de base de la primera fase.

## 2. Diagnóstico y límites

Hay cuatro entradas públicas en `look-test/`. El juego concentra en `index.html` unos 430 kB entre HTML, estilos, SVG, datos, interacción y simulación. El conteo textual da 105 apariciones de `<button`, 35 asignaciones a `.innerHTML`, 80 a `.onclick` y 28 reglas `@media`. Son indicadores de dispersión, no un conteo de componentes distintos. Los SVG embebidos influyen en el peso. Ya existen piezas aprovechables como `svgI`, `dHead`, `confirmAction`, `careError`, `demoStore`, `habitat.dress` y las pruebas en `tools/`.

La meta es **cero valores editables dispersos**. Cada decisión de diseño, contenido, balance o arte tiene nombre, dueño, unidad cuando corresponda y una vía de edición. Los índices de bucles, identidades matemáticas y vértices internos de una malla pueden seguir locales. Los parámetros artísticos reutilizables se exponen como recetas. No llevar fórmulas, código ejecutable ni toda la geometría a JSON. Un mismo valor numérico puede representar decisiones independientes.

| Capa | Posee | No puede depender de |
|---|---|---|
| Fundamentos | Color, texto, espacio, forma, elevación, movimiento, interacción, formatos y accesibilidad | Estado de una partida |
| Componentes | DOM, SVG, estados visuales, foco, eventos y composición | Precios, especies concretas, almacenamiento o Three.js |
| Contenido y balance | Catálogos versionados, mensajes, niveles, curvas, audio y recursos por ID | DOM y objetos vivos del motor |
| Simulación | Reglas, validación, tiempo, costos, objetivos, efectos de acciones y deshacer | CSS, red, cámara o frecuencia de render |
| Presentación del mundo | Escena, cámara, materiales, animación, efectos, audio y calidad | Escritura directa del saldo o la partida |
| Aplicación y adaptadores | Rutas, selección, entrada, persistencia, traducción entre capas y herramientas | Reglas duplicadas de los sistemas anteriores |

## 3. Arquitectura objetivo

Mantener las cuatro URL, el funcionamiento estático y los formatos de guardado durante la transición. Usar módulos ES y contratos JSDoc comprobados con `checkJs` en las piezas extraídas. Evaluar TypeScript o un empaquetador cuando haya un problema medido que lo justifique. El catálogo interactivo puede empezar como otra página estática de desarrollo. Las herramientas de autoría no se importan al jugar.

```text
look-test/
  index.html  gen.html  corrales.html  objetos.html
  app/          entradas, rutas, adaptadores, control de sesión
  design/       tokens fuente, temas, recetas y salidas generadas
  ui/           primitives, controls, patterns, charts, screens
  content/      schemas, locales/es-AR, items, species, levels, balance, biomes
  game/         state, commands, systems, queries, time, random, migrations
  world/        scene, camera, materials, actors, props, effects, audio
  platform/     input, storage, lifecycle, capabilities
  assets/       manifiestos que apuntan a lib, m, sprites, coats y fondos existentes
tools/          validación, generación, catálogo, editor, pruebas y perfiles
docs/system/    decisiones, inventario, contratos, playbooks y registro de retiros
```

**Flujo de una acción**

1. Mouse, touch o teclado emiten la misma intención. El controlador traduce coordenadas a baldosa.
2. Una consulta pura devuelve `{allowed, reasonId, price, footprint}`. Guía, resaltado, vista previa y botón leen esa consulta. El mensaje se resuelve por idioma.
3. Confirmar envía un comando con IDs y coordenadas. La simulación valida otra vez contra el estado actual, cobra una sola vez y devuelve cambios, eventos y operación inversa. Cancelar sólo descarta estado temporal.
4. Los selectores actualizan las vistas afectadas. La escena consume diferencias, el audio escucha eventos y el guardado conserva datos serializables. El DOM y los meshes nunca entran en la partida.
5. Reproducir el caso con semilla, versión de contenido y secuencia de comandos. Separar aleatoriedad cosmética de la que modifica la partida.

## 4. Orden de ejecución

Cada fila se divide en entregas pequeñas y reversibles. Los identificadores remiten al [mapa de cobertura](coverage.md). El orden representa dependencias, no fechas prometidas.

| Fase | Trabajo y dependencia | Se puede cerrar cuando… |
|---|---|---|
| 0 · Medir | Congelar referencias de las cuatro entradas. Inventariar cada componente, variante, literal editable, evento y recurso. Guardar partidas sintéticas y perfiles. | Hay una fila por uso, línea de base reproducible y responsables de UI, juego y arte. La demo no toca partidas reales. |
| 1 · Fundamentos | Desde 0, introducir tokens tipados, alias a variables existentes, formatos, recursos e infraestructura del catálogo. | Cambiar un token modifica el ejemplo de juego y el de laboratorio. El generador es idempotente y detecta ciclos y referencias rotas. |
| 2 · Primer recorrido | Desde 1, migrar **caballo con sed → bebedero**. Usar componentes reales del catálogo y el primer comando con su consulta. | Pasan las condiciones del piloto y se elimina la ruta duplicada. Recién acá se aprueban los contratos base. |
| 3 · Controles y navegación | Desde 2, migrar U01–U05. Primero HUD y pausa, luego navegación, construcción, fichas y diálogos. | Una implementación por patrón, foco y estado preservados, sin superponer catálogos ni CTAs. |
| 4 · Datos y pantallas | Desde 2, construir U06–U09. Empezar por Plata con serie y desglose, luego objetivos, mapa, tienda y ajustes. | Cada dato coincide con la simulación. Gráficos y listas usan la misma fuente, con alternativa textual. |
| 5 · Contenido y reglas | Desde 2, extraer G01–G06 por dominio. Primero objetos, luego especies, economía, niveles y eventos. Migrar partidas por separado. | Validadores cubren referencias y unidades. Los mismos comandos dan el mismo saldo, premios y progreso antes y después. |
| 6 · Mundo y herramientas | Desde 1 y los registros de 5, migrar W01–W05 y A01–A03. Una familia de recursos por entrega. | Juego y laboratorios consumen los mismos recursos. Las escenas de referencia pasan visibilidad, escala, memoria y rendimiento. |
| 7 · Autoría y retiro | Desde el piloto, iterar el editor con cada registro. Al cerrar 3–6, retirar alias, CSS y adaptadores antiguos. | Las cuatro entradas están cubiertas. No quedan llamadas sin migrar, excepciones vencidas ni duplicados activos. Se completan las tareas de edición de la sección 1. |

Se puede avanzar en paralelo en gráficos y contenido tras el piloto. Una persona puede tomar la UI y otra las reglas. Acordar primero IDs, contratos y casos de prueba. Mantener un único responsable de integrar cada flujo en `index.html`.

### Primeras entregas concretas

| PR | Alcance | Evidencia |
|---|---|---|
| 01 | Inventario y pruebas de caracterización. Sin cambios visuales. | Capturas, trazas, medidas y partidas de prueba antes de migrar |
| 02 | Tokens mínimos para superficies, texto, acción, foco, tamaño táctil e íconos. Generar CSS y módulo JS. | Comparación con los valores existentes y prueba de cambio de tema |
| 03 | Catálogo con Button, IconButton, ButtonGroup, Cost y estados. | Ejemplos vivos, navegación por teclado y prueba a 320 px |
| 04 | Extraer el bebedero, su consulta y comando detrás de un adaptador. | Comparar validación vieja y nueva en copias del mismo estado sin cobrar dos veces |
| 05 | Migrar la necesidad, la selección, el resaltado y la confirmación del bebedero. | Video o capturas, pruebas táctiles, deshacer, pausa y recarga. Eliminar el adaptador del flujo cuando pase. |
| 06 | Repetir con comida y sombra, sin sumar componentes específicos por objeto. | El segundo y tercer objeto se describen con datos y políticas existentes |
| 07 | Gráficos de Plata y catálogo de series. | Barras, línea, suma de categorías y tabla alternativa con los mismos valores |

### Contrato de aceptación del piloto

- En el primer corral de 4 × 3, un caballo queda visible con la ficha abierta. El establo automático requiere una esquina libre y al menos 5 × 5. Girar no desplaza la decoración.
- Se llega a la misma acción por la guía, la ficha y Construir. La ficha conserva la referencia al corral al cambiar de vista.
- Sólo se marcan lugares válidos. Agua, terreno exterior, objetos y decoración del jugador producen el motivo correcto. Cambiar de baldosa actualiza una única previsualización.
- Cancelar, girar con dos dedos o reintentar una confirmación inválida no cobra. Confirmar una vez crea un objeto. Deshacer restaura los datos afectados sin perder ingresos posteriores.
- Cambiar el precio en una ficha de prueba actualiza todas las superficies y el débito. Cambiar la densidad visual no reduce el área táctil.
- El recorrido funciona en escritorio, móvil vertical y apaisado, con texto grande, en pausa, a 1× y a 3×. No se modifica el modo libre ni el guardado de demo.

## 5. Cómo se edita y cómo se gobierna

**Catálogo vivo.** Cada ficha se genera desde los props y escenarios del componente de producción. Permite buscar por nombre o uso, cambiar props, pantalla, tema e idioma, probar estados y copiar el ejemplo. Debe mostrar dependencias, consumidores y el archivo fuente. Incluir un modo de escena con semilla, luz, cámara y tamaño de corral fijos.

**Editor progresivo.** Primero editar archivos validados y refrescar el ejemplo. Después generar formularios desde los esquemas con unidades, rangos, selectores de referencias y valor heredado. Ofrecer duplicar, previsualizar, deshacer, restaurar, comparar y exportar un parche revisable. Abrir siempre una copia efímera. Los cambios incompatibles se prueban al reiniciar esa escena. No escribir desde el navegador en producción ni en partidas personales.

**Alta de piezas.** Buscar primero en el catálogo. Si alcanza una variante, sumar la receta y el escenario. Si falta una capacidad, crear contrato, implementación, playbook, prueba y ejemplo antes del primer consumidor. Una nueva excepción necesita motivo, alcance y condición de retiro. No aceptar un prop por pantalla ni estilos arbitrarios para saltear recetas.

**Versionado.** Separar versión de componentes, esquema de contenido y guardado. Publicar cambios de contrato con ejemplo de migración y período de convivencia medido por consumidores pendientes. Mantener los IDs históricos y documentar renombres. Al migrar un guardado, validar una copia, conservar respaldo y escribir sólo al éxito. Un cliente anterior debe detectar un esquema más nuevo antes de sobrescribirlo.

## 6. Calidad específica de un juego

- Separar el reloj de simulación del de cámara, UI y efectos. Introducir pasos fijos y límite de recuperación en una entrega propia con pruebas de equivalencia. Evitar que volver de una pestaña oculta dispare costos o premios inesperados.
- Renderizar la escena por frame y actualizar UI por cambios relevantes. Preservar foco, scroll y selección. Nada de reconstruir todo el catálogo en cada tick. Reutilizar buffers, geometrías y materiales según perfiles. Liberar eventos, texturas, animadores y recursos al salir, con dueño explícito para recursos compartidos.
- Medir en dispositivo real y repetir la misma escena, cámara, cantidad de visitantes y duración. En fase 0, validar como objetivos iniciales un p95 de tiempo por fotograma de 33,3 ms en móvil de referencia y 16,7 ms en escritorio. Registrar también carga inicial, memoria tras 20 aperturas, llamadas de dibujo y tiempo de respuesta al toque. Separar pruebas funcionales con GPU emulada de los presupuestos de rendimiento real.
- Verificar 320 × 568, 392 × 674, 430 × 810, 844 × 390 y 1280 × 800. Incluir Safari en iPhone y Chrome en Android reales antes de declarar paridad. Revisar márgenes seguros, zoom, teclado, lector de pantalla, contraste y movimiento reducido.
- Ejecutar las pruebas actuales con servidor local según [README](../../README.md). Sumar pruebas unitarias de queries y comandos, contratos de catálogo, migraciones, estados visuales y escenarios reproducibles. Congelar animación y semilla para comparar capturas, con tolerancia específica del renderizador.

### Pruebas que acompañan cada entrega

| Cambio | Prueba mínima en el PR | Riesgo que detecta |
|---|---|---|
| Token o control | Matriz de estados, contraste y capturas de consumidores | Un cambio de tema rompe otro contexto |
| Panel o interacción | `tools/mobile.cjs` más el caso específico, con teclado y touch | Pérdida de foco, cancelación o doble acción |
| Regla o nivel | Tests puros, repetición de comandos y partidas de referencia | Cambios involuntarios de precio, dificultad o progreso |
| Mundo o recurso | `tools/habitat.cjs`, escenas fijas y perfil comparativo | Oclusión, deriva de escala o crecimiento de recursos |
| Integración | `tools/smoke.cjs` y recorrido real de la pieza | Regresiones entre laboratorio, juego, pausa y demo |

El servidor y las tres suites indicadas ya existen. Los perfiles, las matrices completas de estados, los validadores y las pruebas puras son trabajo del plan.

## 7. Criterio de cierre y reversión

El tablero de migración registra **identificador, origen, consumidor, reemplazo, dueño, estado, prueba, evidencia, excepción y retiro**. Cada fila avanza por inventario → contrato definido → migración → verificación → retiro del legado. Una pieza en el catálogo sin consumidores reales sigue pendiente.

En cada PR, bloquear nuevos valores dispersos en rutas migradas mediante análisis de CSS y AST de JS, con excepciones explícitas para las fuentes, datos geométricos, archivos generados y terceros. Validar esquemas, recursos, imports entre capas, playbooks y capturas. Al principio exigir que la deuda existente no crezca. Al final exigir cero deuda sin clasificar.

**Terminado** implica 100 % de superficies inventariadas y migradas, 100 % de componentes con ficha y escenarios ejecutables, cero referencias rotas, cero duplicados de reglas y guardados anteriores recuperables. Registrar el denominador al iniciar cada fase y ampliarlo si se descubre otro uso. No dar por cerrada una fase con una regresión de juego, accesibilidad o rendimiento pendiente.

Si una entrega falla, volver al adaptador anterior de esa función o revertir su PR. Evitar dobles escrituras durante la transición. Probar la recuperación en una copia antes de retirar el camino anterior. Las publicaciones se deciden por separado de esta propuesta.
