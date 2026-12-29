# Interfaz móvil de Zoorito

## Auditoría

Mediciones en píxeles CSS con Chromium táctil a 392 × 674, texto normal y sin márgenes de pantalla recortada. La altura inferior incluye los márgenes del contenedor `.dock`. La referencia inicial es `203fc13`.

| Situación | Antes | Ahora | Cambio |
| --- | ---: | ---: | --- |
| Aviso de 12 baldosas | 469 | 36 | Un único anclaje bajo los indicadores |
| Inicio del primer nivel | 227 | 132 | Guía con acceso directo a Pasto |
| Pintar el piso | 363 | 66 | Herramienta activa en lugar del catálogo |
| Primer caballo colocado | 450 | 132 | Se libera la herramienta y aparece Bebedero |
| Catálogo de animales en la demo | 442 | 229 | Una fila desplazable y filtros |
| Colocar una vaca en la demo | 362 | 66 | Selector compacto con salida visible |

## Primer corral

| Pintar el piso | Vista previa del bebedero |
| --- | --- |
| <img alt="El precio queda debajo de los indicadores mientras se pintan 12 baldosas" src="mobile/pasto.png" width="290"> | <img alt="El caballo y el bebedero quedan a la vista con el precio y Confirmar debajo del mapa" src="mobile/bebedero.png" width="290"> |

En la ficha del caballo, tocá **Bebedero**. Las baldosas libres se marcan con un **+**. Podés tocar otra para cambiar la ubicación. **Confirmar** cobra el precio indicado. La **×** descarta la vista previa sin gastar.

Las estructuras automáticas se reservan para corrales de al menos 4 × 4. El establo necesita 5 × 5 y una esquina libre. Si usás su espacio, se retira sin saltar a otra baldosa. Al girar la cámara se conserva la distribución.

## Reglas para nuevas acciones

- La barra inferior organiza **Construir**, **Animales**, **Zoo** y **Ajustes**. Mi zoo en el mapa abre el parque libre. Zoo tiene todo lo de tu zoo y Ajustes todo lo del juego.
- Al abrir el catálogo se ocultan la guía y las barras inferiores. Una opción única se muestra en una fila con el precio, sin filtros. Si la compra se aplica directamente a un corral, el título lo indica.
- Mientras se dibuja, el precio sigue visible aunque el dedo se quede quieto. Agregar un segundo dedo cancela el dibujo y permite girar o acercar la vista.
- Tocar una herramienta de la guía la selecciona sin gastar. En el primer nivel se desactiva al completar su paso. En el resto se puede colocar varias veces. El nombre de la herramienta abre el selector cuando hay alternativas. **Listo** cierra la herramienta.
- Cada estado ofrece como máximo un **Deshacer**. Reservá el amarillo para la acción principal o la selección activa, y el rojo para acciones destructivas. Usá `confirmAction` para mostrar la consecuencia junto a **Cancelar** y el verbo concreto.
- Los controles táctiles principales tienen un mínimo de 44 px. Respetá las áreas seguras y el alto dinámico. Las listas largas se desplazan dentro del panel. Conservá el cierre y la acción principal accesibles.
- Al tocar un corral aparecen juntas la ficha, las flechas de tamaño y el ícono para moverlo; no hay modo de edición. Arrastrar el encabezado permite ampliar la ficha o cerrarla.
- Los estilos del juego están en [mobile.css](../look-test/mobile.css). Al cambiar el criterio de pantalla, actualizá también `PHONE` en [index.html](../look-test/index.html). El laboratorio usa [lab.css](../look-test/lab.css).

## Verificación

Con el servidor local activo, ejecutá `node tools/mobile.cjs`, `node tools/habitat.cjs` y `node tools/smoke.cjs`. Usan contextos de Chromium aislados. La prueba de pintura reproduce un arrastre sobre las esquinas del primer corral. Si cambia la cámara inicial, revisá esas coordenadas.

Para la revisión visual, alterná vertical y horizontal, activá Texto grande y probá el catálogo de la demo, la tienda, el mapa y el laboratorio. En un teléfono físico revisá también los márgenes de la cámara frontal y la barra inferior del navegador.
