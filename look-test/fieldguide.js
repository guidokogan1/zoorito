// Broad educational ranges. The map highlights regions, not exact wild populations.
export const PREDATION = {
  lobo: ['ciervo', 'real', 'oveja', 'cabra', 'vaca', 'alpaca', 'burro', 'cerdo', 'caballo'],
  oso: ['ciervo', 'real', 'oveja', 'cabra', 'cerdo', 'alpaca'],
  leon: ['ciervo', 'real', 'cebra', 'oveja', 'cabra', 'vaca', 'alpaca', 'burro', 'cerdo', 'caballo'],
  tigre: ['ciervo', 'real', 'cebra', 'oveja', 'cabra', 'vaca', 'alpaca', 'burro', 'cerdo', 'caballo'],
};

// home is the broad region displayed on the schematic map. Domestic species show their origin.
export const GUIDE = {
  caballo: {food:'Pastos, heno y otras plantas fibrosas.',habitat:'Praderas y pastizales; hoy es doméstico en todo el mundo.',home:'Domesticado en las estepas de Eurasia.',zones:['eu','as'],fact:'Puede descansar de pie gracias a la estructura de sus patas.'},
  burro: {food:'Hierbas, hojas y vegetación seca.',habitat:'Ambientes áridos y pastizales; hoy vive con personas en muchos países.',home:'Su antepasado silvestre procede de África.',zones:['af'],fact:'Sus orejas grandes ayudan a escuchar a distancia y a disipar calor.'},
  alpaca: {food:'Pastos de altura y heno.',habitat:'Pastizales fríos de montaña.',home:'Andes de Sudamérica.',zones:['sa'],fact:'Su fibra abriga mucho y se usa para hacer tejidos.'},
  ciervo: {food:'Hierbas, hojas, brotes y frutos.',habitat:'Bosques, claros y pastizales.',home:'Hay distintas especies en Europa, Asia y América.',zones:['na','sa','eu','as'],fact:'Muchas especies renuevan sus astas cada año.'},
  zorro: {food:'Pequeños animales, insectos y frutos.',habitat:'Bosques, praderas y zonas abiertas.',home:'Europa, Asia, África y Norteamérica, según la especie.',zones:['na','eu','as','af'],fact:'Usa la cola para mantener el equilibrio y abrigarse.'},
  real: {food:'Hierbas, hojas, brotes y bellotas.',habitat:'Bosques templados y praderas cercanas.',home:'Europa y partes de Asia.',zones:['eu','as'],fact:'Los machos pueden bramar durante la época de reproducción.'},
  lobo: {food:'Mamíferos silvestres; también puede carroñear.',habitat:'Bosques, tundra y pastizales.',home:'Norteamérica, Europa y Asia.',zones:['na','eu','as'],fact:'La manada se comunica con aullidos, posturas y olores.'},
  vaca: {food:'Pasto y forraje.',habitat:'Pastizales y granjas.',home:'Domesticada a partir de bovinos de Eurasia.',zones:['eu','as'],fact:'Es rumiante: vuelve a masticar el alimento después de tragarlo.'},
  oveja: {food:'Pastos, hierbas y heno.',habitat:'Praderas y zonas de pastoreo.',home:'Domesticada en Asia occidental.',zones:['as'],fact:'Reconoce a otras ovejas por su cara.'},
  cerdo: {food:'Raíces, frutos, semillas y pequeños invertebrados.',habitat:'Granjas; sus parientes silvestres viven en bosques.',home:'Domesticado en distintas zonas de Eurasia.',zones:['eu','as'],fact:'El barro le ayuda a refrescarse y proteger la piel.'},
  cabra: {food:'Hojas, arbustos, hierbas y heno.',habitat:'Laderas rocosas y pastizales.',home:'Domesticada en Asia occidental.',zones:['as'],fact:'Sus pezuñas le dan buen agarre al trepar.'},
  camello: {food:'Arbustos y plantas resistentes a la sequía.',habitat:'Desiertos y estepas secas.',home:'África del Norte y Asia, según el tipo de camello.',zones:['af','as'],fact:'La joroba almacena grasa, no agua.'},
  cebra: {food:'Principalmente pastos.',habitat:'Sabanas y pastizales.',home:'África subsahariana.',zones:['af'],fact:'El patrón de rayas de cada individuo es distinto.'},
  mono: {food:'Frutos, semillas, raíces e insectos.',habitat:'Sabanas, montes y zonas rocosas.',home:'África y parte de la península arábiga.',zones:['af','as'],fact:'Los babuinos viven en grupos sociales numerosos.'},
  oso: {food:'Frutos, raíces, insectos, peces y otros animales.',habitat:'Bosques, montañas y tundra.',home:'Norteamérica, Europa y Asia.',zones:['na','eu','as'],fact:'Su olfato es una de sus herramientas más importantes para buscar comida.'},
  jirafa: {food:'Hojas y brotes de árboles.',habitat:'Sabanas y bosques abiertos.',home:'África subsahariana.',zones:['af'],fact:'Su lengua larga le permite alcanzar hojas entre ramas espinosas.'},
  rinoceronte: {food:'Pastos u hojas, según la especie.',habitat:'Sabanas, matorrales y bosques.',home:'África y Asia, según la especie.',zones:['af','as'],fact:'El cuerno está hecho principalmente de queratina, como las uñas.'},
  hipopotamo: {food:'Principalmente pastos.',habitat:'Ríos y lagunas cercanos a pastizales.',home:'África subsahariana.',zones:['af'],fact:'Pasa gran parte del día en el agua para cuidar su piel del sol.'},
  leon: {food:'Mamíferos grandes, especialmente herbívoros.',habitat:'Sabanas y bosques abiertos.',home:'África; también existe una pequeña población en India.',zones:['af','as'],fact:'Es uno de los pocos felinos que vive en grupos familiares.'},
  tigre: {food:'Ciervos y otros mamíferos.',habitat:'Bosques y humedales.',home:'Distintas regiones de Asia.',zones:['as'],fact:'A diferencia de muchos felinos, suele entrar al agua y nadar.'},
  elefante: {food:'Hierbas, hojas, corteza y frutos.',habitat:'Sabanas y bosques.',home:'África y Asia, según la especie.',zones:['af','as'],fact:'La trompa sirve para oler, agarrar comida y beber.'},
  panda: {food:'Casi exclusivamente bambú.',habitat:'Bosques de montaña con bambú.',home:'Montañas del centro de China.',zones:['as'],fact:'Tiene un hueso de la muñeca que funciona como un falso pulgar.'},
  guepardo: {food:'Gacelas y otros antílopes chicos.',habitat:'Sabanas y pastizales abiertos.',home:'África; muy pocos en Irán.',zones:['af','as'],fact:'Es el animal terrestre más rápido: pasa de 0 a 100 km/h en unos tres segundos.'},
  osopolar: {food:'Focas, sobre todo.',habitat:'Hielo marino y costas del Ártico.',home:'El Ártico: Canadá, Alaska, Groenlandia, Noruega y Rusia.',zones:['na','eu','as'],fact:'Su piel es negra y su pelo es transparente: se ve blanco por cómo refleja la luz.'},
  bisonte: {food:'Pastos y hierbas.',habitat:'Praderas y bosques abiertos.',home:'Norteamérica; el bisonte europeo, en Polonia y alrededores.',zones:['na','eu'],fact:'Es el mamífero terrestre más pesado de Norteamérica y aun así corre a 55 km/h.'},
  gacela: {food:'Pastos, hojas y brotes.',habitat:'Sabanas y semidesiertos.',home:'África y Asia.',zones:['af','as'],fact:'Cuando ve un peligro salta en el lugar con las patas rígidas, como un resorte.'},
  nu: {food:'Pastos cortos.',habitat:'Sabanas y llanuras abiertas.',home:'África del este y del sur.',zones:['af'],fact:'Más de un millón cruzan cada año el Serengueti y el Masái Mara siguiendo la lluvia.'},
  gorila: {food:'Hojas, tallos, frutos y algún insecto.',habitat:'Selvas y bosques de montaña.',home:'África central.',zones:['af'],fact:'Comparte con las personas más del 98% de su ADN.'},
};

