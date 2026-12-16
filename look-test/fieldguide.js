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
};

const land = {
  na:'M26 27 38 14 61 18 77 28 68 41 62 49 50 51 45 62 35 58 30 45 20 39Z',
  sa:'M55 62 74 59 81 76 76 95 70 111 65 133 55 121 50 99 44 82Z',
  eu:'M145 30 158 25 174 29 177 41 164 47 149 43Z',
  af:'M145 51 169 48 183 66 175 89 162 112 151 103 144 78 138 63Z',
  as:'M176 23 203 14 248 19 279 34 271 50 251 57 239 74 218 68 203 53 183 50 174 40Z',
  oc:'M248 99 271 95 287 106 281 119 263 123 249 114Z',
};
export const worldMap = zones => '<svg viewBox="0 0 310 145" role="img" aria-label="Mapa esquemático de regiones" class="guide-map"><rect width="310" height="145" rx="12" fill="#dceae4"/><path d="M0 72h310M0 36h310M0 108h310M77 0v145M155 0v145M232 0v145" stroke="#b8d2cb" stroke-width=".7"/>'+
  Object.entries(land).map(([k,d])=>'<path d="'+d+'" fill="'+(zones.includes(k)?'#e5a957':'#93b8a3')+'" stroke="#f6f3e9" stroke-width="2" stroke-linejoin="round"/>').join('')+
  '<text x="10" y="138" fill="#3b5c54" font-size="10" font-family="sans-serif">REGIONES ORIENTATIVAS</text></svg>';
