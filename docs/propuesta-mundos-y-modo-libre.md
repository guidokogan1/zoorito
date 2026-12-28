# Propuesta: mundos 31–50 y modo libre (23/12)

Sale de tres referencias que mandó Guido el 23/12 (United Online, Trapitos y un paquete de Blender) y de su pedido de que en el modo libre convenga cambiar de animales por espacio o por fama.

## Lo que nos enseñaron las referencias

1. **Un mundo se reconoce por sus edificios y por un ícono, no por el color del piso** (United Online: pueblo de techos azules, ciudad del desierto con cúpulas, faro que barre la costa al atardecer, globos para viajar entre zonas).
2. **Cada nivel con su postal y un número que perseguir** (Trapitos: una imagen por zona en el mapa, textos con chiste en el remate, un récord que se comparte).
3. **El trabajo es iterar, no el primer render** (el autor de United Online: "la IA hace demos lindas con assets prearmados; un juego de principio a fin lleva meses").

## Mundos 31–50: más zoológico

Corrección de Guido (23/12): las referencias eran para ver lo que la gente logra con IA, no para cambiar de tema. Zoorito sigue siendo un zoológico; no hay mundos "argentinos".

Lo que sí se toma: cada mundo es una zona del zoo con sus construcciones, un ícono visible desde el mapa de islas y especies nuevas.

| Niveles | Mundo | Ícono | Especies | Lo que pide |
|---|---|---|---|---|
| 31–35 | El pantano | muelle y casita de madera sobre el agua | carpincho, tapir, ciervo de los pantanos; después cocodrilo y garza | Mucha agua: animales que nadan y otros que no pueden mojarse |
| 36–40 | El polo | iglú y faro | oso polar, lobo, reno; después pingüino y foca | Frío: refugios, agua fría, comida cara |
| 41–45 | La selva | pasarela colgante y cascada | jaguar, tapir, monos; después tucán y loro | Árboles altos, sombra, animales que se escapan si el corral es bajo |
| 46–50 | El gran zoo | portón de hierro y trencito | todas mezcladas | Fama, servicios y personal; el 50 es el nivel complejo |

Las especies sin "después" salen con los cuerpos que ya tenemos; las aves y reptiles necesitan cuerpos nuevos.

**Hecho el 23/12:** los cuatro mundos y los 20 niveles están en el juego; el detalle está en `docs/levels.md`. Cada mundo tiene su ícono en la isla del mapa: granero con molino, boletería con globos, oasis, baobab con jeep, molino de agua, escenario con estrella, muelle con bote, iglú, pasarela colgante y trencito (quieto si el sistema pide menos movimiento). Faltan las aves y reptiles.

Niveles complejos en el 35, 40, 45 y 50, con un portón de estrellas antes de cada uno, igual que en el 1–30. La dificultad sube con presupuestos más ajustados, más metas a la vez, horas felices más largas y eventos más seguidos. La ayuda silenciosa ya cubre a quien se traba.

## Modo libre: que la fama mande

### 1. La fama como escalera (hecho el 23/12)
Doce categorías, y llegar arriba es lo máximo del juego. Guido, 23/12: *"que sea difícil, largo, que vayas teniendo de a un animal o de a dos animales nuevos, que estés un poco trabado en algún nivel"*.

Granjita → Granja escuela → Zoo de barrio → Zoo del pueblo → Zoo municipal → Parque de fauna → Zoo regional → Reserva → Gran zoo → Zoo nacional → Zoo famoso → Zoo de renombre mundial.

- La Granjita arranca con seis animales de granja. Cada categoría suma una o dos especies; el elefante llega sólo con la última.
- Una de cada dos categorías suma un empleado por puesto.
- Cuánto tarda (un día de juego son unos 6 minutos), según la simulación de `tools/freeplay.test.mjs`:
  - **Quien rota animales**: categoría 3 a los 19 días, 6 a los 90, 8 a los 143. Arriba, unos 200 días, más de 20 horas de juego.
  - **Quien nunca cambia de animales**: tarda 42 días en la categoría 3 y a los 145 días todavía está en la 5.
- La fama no baja de la categoría ya alcanzada. Sí deja de subir cuando la gente está menos conforme de lo que espera, y lo que espera sube con cada categoría (de 45% a 88%).
- Pantalla "Fama del zoo" (Zoo → Fama), con este diseño:
  - las medallas en carrusel;
  - la barra hasta la próxima categoría;
  - cuatro datos de cómo sumar, con el más urgente resaltado;
  - lo que viene a ver la gente, con su novedad;
  - la escalera con los animales de cada categoría, en arcilla mientras no llegaste.
- Al subir de categoría hay una ceremonia corta: la medalla sube girando, un destello y los animales nuevos.

### 2. Cambiar de animales (lo que pidió Guido)

**Hecho el 23/12:**
- **Crías.** Nacen sólo en grupos felices, de dos o más animales, en un corral cómodo y con espacio de sobra. Hay hasta dos crías por corral y crecen a los tres días.
- **Otros zoos** (Zoo → Otros zoos). Desde Granja escuela llegan propuestas cada día:
  - venderles animales que te sobran, por plata y algo de fama;
  - cambiarlos por dos de una especie que no tenés, a veces una que todavía no podrías comprar.
  - Los animales que llegan aparecen primeros en el catálogo, gratis y marcados "de regalo".
- **Pedidos.** "Una escuela viene a ver jirafas": si las tenés contentas en dos días, sumás fama y plata. Si no, se van y queda el aviso.
- Cada día nuevo aparece un aviso con lo que pasó.

Pendiente de esta sección: las especies estrella por temporada.
- **Atractivo y novedad.** Cada especie da fama por hora según su atractivo (una gallina poco, un jaguar mucho). La novedad se gasta: si hace mucho que tenés los mismos animales, la gente se aburre y la fama que dan baja de a poco. Traer una especie nueva la renueva.
- **Las crías llenan el corral.** Los animales contentos tienen crías. Un corral que se llena pierde comodidad, así que hay que agrandar o mandar animales a otro zoo.
- **Intercambio con otros zoos.** Una vez por día llegan dos o tres ofertas: "El zoo del lago te da un puma por tres cabras". Con eso cambiar de animales es una decisión, no un trámite. Vender un animal feliz da fama por buen trato; uno triste te la quita.
- **Especies estrella por temporada.** Cada temporada el público pide algo ("este verano todos quieren ver pingüinos") y el que lo tiene gana fama doble.

### 3. Servicios que se distinguen

**Hecho el 23/12 (en el modo libre):** comida, bebida y baños tienen tres niveles cada uno.
- Comida: Carrito de comida, Heladería y Restaurante.
- Bebida: Puesto de jugos, Kiosco y Cafetería.
- Baños: Baño químico, Baños y Baños familiares. Cada nivel se ve distinto en el mapa.

Cada nivel atiende a más gente, deja más plata y cuesta más mantener. El segundo llega con Zoo del pueblo y el tercero con Zoo regional.

Si un servicio no da abasto, la gente se queja de la fila y baja la satisfacción. Los de nivel alto suman comentarios buenos. En los niveles del juego los diseños siguen siendo sólo estéticos.
Cada servicio tiene tres versiones que cambian capacidad, precio, belleza, satisfacción y mantenimiento:

| Servicio | Básico | Medio | Mejor |
|---|---|---|---|
| Baños | letrina (barata, fea, se ensucia rápido) | baño público | baño con cambiador (las familias se quedan más) |
| Comida | carrito de panchos | heladería (vende mucho con calor) | parrilla con vista (cara, mucha satisfacción y fama) |
| Bebida | canilla libre (gratis, no deja plata) | kiosco | café con terraza |

Servicios nuevos: tienda de regalos (vende peluches del animal estrella), primeros auxilios (evita quejas en olas de calor), mirador (belleza y fama), trencito (los visitantes recorren más y gastan más) y show de comida a hora fija (pico de visitantes).

### 4. Contratar gente

**Hecho el 23/12 (en el modo libre):** al contratar se elige entre tres candidatos, que cambian cada día.
- Veloz: 35% más rápido y cobra un poco más.
- Paciente: con su trato los animales se enferman la mitad de seguido.
- Con experiencia: 60% más rápido y cobra casi el doble.
- Aprendiz: cobra 60%, arranca lento y mejora cada día.
- Responsable: ritmo y sueldo normales.

Cada persona tiene nombre, ritmo y sueldo propios, y se la puede despedir. Las partidas viejas pasan sus empleados como "Responsable".
- Al contratar aparecen tres candidatos con nombre, sueldo y una virtud o un defecto: rápido, cariñoso con los animales, caro pero experto, principiante que aprende.
- Los empleados suben de nivel con los días y tienen ánimo: si trabajan de más, rinden menos.
- Puestos nuevos: guía (más fama por visitante), seguridad (menos fugas) y especialista (cuidador de felinos o de animales de agua).

### 5. Un poco de desafío
- La gente exige más cuando sube la fama.
- Los sueldos y el mantenimiento se cobran por día.
- Pedidos de la semana: "una escuela viene el jueves y quiere ver jirafas".
- Eventos: ola de calor, inspección, visita de un famoso.
- Si el zoo se queda quieto, la fama baja de a poco.

## Orden sugerido
1. Modo libre: escalera de fama, novedad, crías, intercambio, servicios en tres versiones y contratación con candidatos. Es lo que más cambia cómo se juega.
2. Especies nuevas con cuerpos que ya existen: carpincho, tapir, ciervo de los pantanos, reno, jaguar y puma.
3. Mundos 31–50, con su ícono y sus edificios.
4. Aves y reptiles: pingüino, cocodrilo, tucán y garza.
