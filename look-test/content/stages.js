import { SP, GROUP_MIN, minAreaM2 } from "../animal-catalog.js";
import { tilesFor } from "../scale.js";
import { PEN_TILE_PRICE } from "./economy.js";
import { strings } from "./strings.js";
import { allCozy, nearlyPerfect, newPhoto } from "./goals.js";

const say = strings.stages;
const more = (wants, beat, extra = {}) => ({ kind: "more", wants, beat, ...extra });
const swap = (out, wants, beat) => ({ kind: "renew", out, wants, beat });
const people = (n, beat) => ({ kind: "crowd", n, beat });
const lovely = (n, beat) => ({ kind: "beauty", n, beat });
const goal = (make, beat) => ({ kind: "goal", make, beat });
const well = (share, beat, min = 8) => ({ kind: "well", share, min, beat });

export const STAGES = {
  elpozo: [more({ cabra: 3 }, "Tres cabras siguieron a los camellos. Ya hay agua para otro bebedero.", { water: 1 })],
  cabrasalsol: [more({ zorro: 2 }, "De noche llegaron dos zorros con sed. Ya hay agua para otro bebedero.", { water: 1 })],
  sed: [people(54, "El pueblo quiere ver a sus animales. Que vengan todos.")],
  eloasis: [goal(nearlyPerfect("camello", 2), "Están vivos, que no es poco. Ahora, que mis camellos olviden la sed.")],
  gransequia: [lovely(45, "Ya casi llueve. Que la lluvia encuentre algo verde.")],
  lamanada: [more({ nu: 3 }, "Tres ñus seguían a las cebras. Siempre viajan juntos.")],
  cuelloslargos: [goal(newPhoto("jirafa"), "Un periódico quiere contarlo y no tiene cámara. ¿Le sacas la foto?")],
  masterreno: [goal(allCozy({ caballo: 2, burro: 2 }), "Los caballos y los burros vieron llegar a los elefantes. Que ellos también vivan bien.")],
  elcazador: [more({ gacela: 4 }, "Llegaron cuatro gacelas corriendo. A los leones, ni verlos.")],
  reydelasabana: [well(0.6, "La inspección no solo cuenta animales: mira si están bien.")],

  elrio: [more({ carpincho: 3 }, "Traigo tres capibaras. Aman el agua tanto como los hipopótamos."), people(24, "Arreglé la barca y ya puedo traer gente. ¿La recibes?")],
  temporadadelluvias: [lovely(72, "Con tanta agua todo crece. Aprovecha y planta."), people(42, "Paró de llover un rato. Ahora sí, a llenarlo.")],
  eloso: [more({ ciervo: 3 }, "Del mismo bosque llegan tres ciervos. Lejos del oso, por favor."), people(24, "En el puerto todos hablan del oso pescador.")],
  eltigre: [more({ tapir: 1 }, "Detrás del tigre venía un tapir, muerto de miedo. Ponlos lejos."), people(22, "Nadie cree que haya un tigre. Que vengan a verlo.")],
  granrio: [well(0.5, "Están a salvo. Ahora falta que olviden la crecida."), people(44, "Los vecinos inundados quieren volver a ver a sus animales.")],
  losbabuinos: [swap("oveja", { cabra: 4 }, "Tanto ruido asusta a las ovejas: vuelven con Rosa. Llegan cuatro cabras."), people(36, "Salió el primer artículo. Mañana habrá fila.")],
  elrinoceronte: [more({ cebra: 3 }, "Está solo. Tres cebras le harán compañía a distancia."), swap("cebra", { gacela: 4 }, "Las cebras se van a la sabana de Amara. Llegan cuatro gacelas."), people(26, "El artículo sale mañana y todos querrán verlo.")],
  loquedicelagente: [lovely(72, "Un señor me dijo: «Está bien, pero le falta verde». Anotado."), people(56, "Ahora quiero preguntar a mucha más gente.")],
  elciervoreal: [swap("alpaca", { llama: 3 }, "Las alpacas se mudan a la granja de Rosa. Llegan tres llamas."), people(38, "La portada ya está en la calle. Prepara la entrada.")],
  elpanda: [well(0.5, "Quienes cuidan al panda miran a los demás. Que estén igual de bien.")],

  loscarpinchos: [more({ ciervopantano: 2 }, "Con ellos venían dos ciervos de los pantanos. Se conocen de siempre."), people(30, "En el pueblo todos quieren ver a los capibaras.")],
  patasenelagua: [swap("carpincho", { flamenco: 6 }, "Los capibaras ya pueden volver al humedal. Llegan seis flamencos."), people(42, "Seis flamencos se ven desde la carretera. Frenan hasta los camiones.")],
  eltapir: [more({ carpincho: 3 }, "Nadie es más tranquilo que un capibara. Tres serán buenos vecinos."), people(26, "Vienen a verlo. Que hablen en voz baja.")],
  losquenosemojan: [more({ oveja: 4 }, "Llegan cuatro ovejas empapadas, y agua para un bebedero más.", { water: 1 }), people(44, "Ya se puede pasar por el camino. Vendrá gente.")],
  elgranestero: [well(0.6, "Mañana llegan los que deciden. Que vean animales contentos."), people(70, "Hoy se vota. Cuanta más gente, mejor.")],
  losrenos: [more({ pinguino: 4 }, "Cuatro pingüinos en mi trineo. ¡Si son de la Patagonia!"), people(40, "Los niños del pueblo nunca han visto un reno.")],
  lamanadaylobos: [more({ bisonte: 3 }, "Se congeló el paso y cruzaron tres bisontes. También temen al lobo."), people(38, "Los lobos aúllan por la noche y la gente viene a oírlos.")],
  elosopolar: [more({ pinguino: 4 }, "Cuatro pingüinos piden sitio. Nunca vieron un oso: sepáralos."), people(30, "Todos quieren ver nadar al oso.")],
  oladecalor: [more({ pinguino: 5 }, "Un barco dejó cinco pingüinos acalorados. Ponlos lejos del oso."), people(32, "Bajó un poco el calor y la gente se anima a salir.")],
  laexpedicion: [well(0.6, "La expedición mide comida, agua y espacio. Que todo esté perfecto."), people(76, "La noticia ya salió. Vienen a ver el polo.")],

  eljaguar: [more({ mono: 4 }, "Llegan cuatro babuinos de África. Lejos del jaguar."), swap("mono", { lemur: 5 }, "Los babuinos ya tienen una reserva. Llegan cinco lémures."), people(32, "Quiero que la gente vea lo que está a punto de perder.")],
  losgorilas: [more({ tapir: 1 }, "Un tapir perdido llegó hasta la puerta."), well(0.6, "Los gorilas comen, pero no juegan. Algo les falta."), people(28, "Ahora sí: que vengan a conocer a la familia.")],
  escapistas: [swap("jaguar", { lemur: 5 }, "El jaguar vuelve a una selva protegida. Llegan cinco lémures."), well(0.6, "Una noche sin fugas. Mejora los corrales y habrá más."), people(38, "Hay gente esperando a ver quién se escapa.")],
  lasombradelaselva: [more({ mono: 4 }, "Cuatro babuinos también buscan sombra."), swap("mono", { gorila: 2 }, "Los babuinos vuelven a su sabana. Llegan dos gorilas."), people(26, "Bajo los árboles se está tan bien que nadie se va.")],
  corazondelaselva: [well(0.5, "Vienen los de la empresa. Que vean cómo vive una selva sana."), people(70, "Cuanta más gente la quiera, más difícil será talarla.")],
  todoslosmundos: [well(0.5, "Mi hija dice que algunos están «más o menos». Nunca se equivoca."), people(48, "Abrimos las puertas del parque.")],
  laentradacara: [lovely(72, "Si van a pagar más, que cada rincón valga la pena."), swap("cebra", { gacela: 4 }, "Las cebras vuelven a la sabana de Amara. Llegan cuatro gacelas."), people(60, "Empieza la temporada. A ver cuántos vienen.")],
  findesemanalargo: [swap("cebra", { gacela: 4 }, "Segundo día. Las cebras se van a la sabana y llegan cuatro gacelas."), well(0.5, "Segunda noche. Tanta gente cansa: que los animales estén cómodos."), people(54, "Tercer y último día, el más lleno de todos.")],
  lagranapertura: [well(0.5, "Llegó la prensa extranjera y mira de cerca a los animales."), people(152, "Ahora sí: se abren todas las puertas.")],
  elzoomasgrande: [well(0.5, "El más grande, listo. Falta lo difícil: el más feliz."), people(196, "Que venga el mundo.")],

  latortugacentenaria: [more({ flamenco: 6 }, "Seis flamencos bajaron a descansar y no quieren irse."), swap("flamenco", { pinguino: 4 }, "Los flamencos siguen su viaje. La corriente trajo cuatro pingüinos."), people(48, "Llegó el barco de los paseos. Vienen a ver a las tortugas.")],
  pataslargas: [more({ pinguino: 5 }, "Amanecieron cinco pingüinos en la playa. Tampoco preguntes cómo."), well(0.6, "Un flamenco sano es más rosa. Que se note desde lejos."), people(54, "Los colores se ven desde el barco.")],
  lacolonia: [more({ flamenco: 6 }, "Los flamencos vinieron a mirar a los pingüinos y se quedaron."), swap("flamenco", { tortuga: 3 }, "Los flamencos siguen su viaje. Tres tortugas viejas buscan casa."), people(36, "La fila de pingüinos ya es famosa.")],
  solyescamas: [more({ flamenco: 6 }, "Seis flamencos buscan laguna. Lejos del cocodrilo, claro."), well(0.5, "También quien da miedo merece estar cómodo."), people(48, "Vienen por el miedo y se van con ternura.")],
  elfaro: [well(0.5, "Falta un día. Que esa noche no le falte nada a nadie."), people(94, "Es la noche. Enciende todo.")],
  lunallena: [more({ zorro: 2 }, "Dos zorros miran desde la oscuridad. Diles que pasen."), swap("zorro", { lemur: 5 }, "Los zorros vuelven con Samir. Cinco lémures no pueden dormir."), people(34, "Ahora que hay luz, la gente se anima.")],
  elpandarojo: [more({ koala: 3 }, "Llegan tres koalas en ambulancia. Vienen cansados."), swap("koala", { lemur: 5 }, "Los koalas pasan a la clínica. Llegan cinco lémures."), people(36, "Vienen en voz baja, para no asustarlo.")],
  lasiestadelkoala: [more({ zorro: 2 }, "Dos zorros huyeron del mismo incendio. Prometen no hacer ruido."), well(0.6, "Comer no basta para curarse. Hay que dormir tranquilo."), people(46, "La gente dona eucaliptos para ellos.")],
  nochedefaroles: [more({ mapache: 3 }, "Tres mapaches vienen por las sobras de la fiesta."), swap("mapache", { koala: 3 }, "Los mapaches ya cenaron y se van. Tres koalas buscan dónde dormir."), people(44, "Los faroles se ven desde la ciudad.")],
  lagrannoche: [well(0.5, "Falta una hora. Mira uno por uno que estén bien."), people(146, "La ciudad viene caminando con linternas.")],
  paraarriba: [more({ cabra: 3 }, "Tres cabras siguieron a los íbices, a ver quién sube más."), swap("cabra", { llama: 3 }, "Las cabras bajan al valle. Suben tres llamas cargadas."), people(30, "Las llamas conocen el camino y traen gente.")],
  lacima: [more({ alpaca: 3 }, "Tres alpacas se quedaron sin pastor. Ponlas lejos del leopardo."), swap("alpaca", { llama: 3 }, "Volvió el pastor por sus alpacas. Tres llamas necesitan casa."), people(26, "Suben a ver si aparece el leopardo. Paciencia.")],
  vecinosapretados: [lovely(58, "Pequeño no quiere decir feo. Que dé gusto mirarlo."), people(50, "Hicieron un puente sobre la carretera. Vuelve la gente.")],
  elmirador: [more({ cabra: 3 }, "Tres cabras quieren el mejor balcón de la montaña."), people(40, "El sendero está listo. Que suban.")],
  lacumbre: [well(0.6, "Rosa está en camino. Quiere verlos contentos, uno por uno."), people(136, "Rosa invitó a todos los que ayudaste: Tomás, Samir, Amara, Beto, Lina…")],
  elpangolin: [more({ conejo: 4 }, "Cuatro conejos los siguieron sin hacer ruido."), people(28, "La gente quiere conocerlos. Que miren de lejos.")],
  elokapi: [more({ pangolin: 2 }, "Hallaron otros dos pangolines en una maleta. Necesitan casa."), people(36, "Vienen a ver al «caballo rayado». Ya les explicaré.")],
  ellince: [more({ okapi: 2 }, "Otro refugio se quedó sin sitio. Nos manda dos okapis."), people(40, "La cría ya abrió los ojos. Todos quieren verla.")],
  silencio: [lovely(52, "Ya no hay ruido. Ahora, que sea un lugar bonito."), people(44, "Les pedí que vinieran de puntillas. Vinieron.")],
  elrefugio: [well(0.6, "Que ninguno dependa de la suerte. Míralos uno por uno."), people(138, "Hoy les ponemos nombre a las crías. Vienen todos.")],
};

const CARE = ["o:agua", "o:comida", "p:pasto", "p:tierra", "p:arena", "p:roca", "recinto", "d:arbusto", "d:arbol", "borrar"];
const GRANT = { well: 700, crowd: 500, beauty: 500, photo: 500, comfy: 700 };
const nameOf = (sp, n) => (n === 1 ? SP[sp].name : SP[sp].pl).toLowerCase();
const listed = (wants) => {
  const names = Object.entries(wants).map(([sp, n]) => n + " " + nameOf(sp, n));
  return names.length > 1 ? names.slice(0, -1).join(", ") + " y " + names.at(-1) : names[0];
};

export function grantOf(wants) {
  const total = Object.entries(wants).reduce((sum, [sp, n]) => {
    const tiles = Math.max(9, tilesFor(minAreaM2(sp, Math.max(n, GROUP_MIN[sp] || 1))));
    return sum + SP[sp].price * n + tiles * (PEN_TILE_PRICE + 10) + 160;
  }, 0);
  return Math.ceil((total * 1.2) / 50) * 50;
}

export function buildStage(spec, game) {
  const { kind, beat, wants = null, out = null, water = 0 } = spec;
  if (wants) {
    const total = Object.values(wants).reduce((a, b) => a + b, 0);
    const have = (S) => Object.entries(wants).reduce((sum, [sp, n]) => sum + Math.min(n, game.happy(S, sp)), 0);
    const left = (S) => (out ? S.anims.filter((a) => a.sp === out).length : 0);
    return {
      kind, beat, wants, out, water, grant: grantOf(wants), cast: Object.keys(wants),
      asks: out ? "renew" : undefined,
      t: listed(wants) + (total === 1 ? " feliz" : " felices"),
      leaves: out ? { sprite: out, name: nameOf(out, 2), feminine: SP[out].art === "una" } : null,
      tools: [...Object.keys(wants).map((sp) => "a:" + sp), ...CARE, ...Object.keys(wants).flatMap((sp) => Object.keys(SP[sp].terr).map((floor) => "p:" + floor))],
      ok: (S) => have(S) >= total && left(S) === 0,
      prog: (S) => have(S) + "/" + total,
    };
  }
  if (kind === "goal") {
    const wanted = spec.make(game);
    const cast = wanted.snap ? [wanted.snap] : wanted.kinds;
    const floors = cast.flatMap((sp) => Object.keys(SP[sp].terr)).map((floor) => "p:" + floor);
    return { ...wanted, kind, beat, water, cast, tools: [...CARE, ...new Set(floors), ...cast.map((sp) => "a:" + sp)], grant: GRANT[wanted.snap ? "photo" : "comfy"] };
  }
  const base = { kind, beat, water, cast: [], tools: kind === "well" ? CARE : [], grant: GRANT[kind], note: "" };
  if (kind === "crowd") return { ...base, asks: "crowd", n: spec.n, t: say.crowd(spec.n), ok: () => game.crowd >= spec.n, prog: () => Math.min(spec.n, game.crowd) + "/" + spec.n };
  if (kind === "beauty") return { ...base, asks: "beauty", n: spec.n, t: say.beauty(spec.n), ok: () => game.belCache >= spec.n, prog: () => Math.min(spec.n, game.belCache) + "/" + spec.n };
  const count = () => game.groupsCache.filter((g) => g.mood === "feliz" && g.score >= spec.min).reduce((sum, g) => sum + g.cnt, 0);
  const need = (S) => Math.max(1, Math.ceil(S.anims.length * spec.share));
  let asked = 1;
  const askedNow = (S) => (asked = need(S));
  return { ...base, asks: "well", min: spec.min, get n() { return asked; }, t: say.well(spec.share, spec.min), ok: (S) => S.anims.length > 0 && count() >= askedNow(S), prog: (S) => Math.min(askedNow(S), count()) + "/" + askedNow(S) };
}

export const stagesOf = (level, game) => (STAGES[level.key] || []).map((spec) => buildStage(spec, game));

export function levelAt(level, stage) {
  const reached = (level.stages || []).slice(0, stage);
  if (!reached.length) return level;
  const water = reached.reduce((sum, part) => sum + part.water, 0);
  const opened = reached.some((part) => part.tools.length);
  const tools = reached.flatMap((part) => part.tools).filter((tool) => !(tool === "o:agua" && level.limits && !level.limits.agua && !water));
  return { ...level, edit: level.edit || opened, tools: [...new Set([...level.tools, ...tools])], limits: level.limits && { ...level.limits, agua: level.limits.agua + water } };
}
