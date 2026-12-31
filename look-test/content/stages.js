import { SP, GROUP_MIN, minAreaM2 } from "../animal-catalog.js";
import { tilesFor } from "../scale.js";
import { PEN_TILE_PRICE } from "./economy.js";
import { strings } from "./strings.js";
import { allCozy, bloomGoal, everyoneFed, looseFed, nearlyPerfect, newPhoto, shownGoal } from "./goals.js";

const say = strings.stages;
const more = (wants, beat, extra = {}) => ({ kind: "more", wants, beat, ...extra });
const swap = (out, wants, beat) => ({ kind: "renew", out, wants, beat });
const people = (n, beat) => ({ kind: "crowd", n, beat });
const lovely = (n, beat) => ({ kind: "beauty", n, beat });
const goal = (make, beat) => ({ kind: "goal", make, beat });
const well = (share, beat, min = 8) => ({ kind: "well", share, min, beat });

export const STAGES = {
  granapertura: [more({ lobo: 2 }, "El pueblo te da dinero para dos lobos. Hazles casa."), lovely(70, "Se corrió la voz. Que el pueblo encuentre un zoo precioso.")],
  elpozo: [more({ cabra: 3 }, "Tres cabras seguían a los camellos. Pon otro bebedero.", { water: 1 })],
  cabrasalsol: [more({ zorro: 2 }, "Llegaron dos zorros con sed. Compra otro bebedero.", { water: 1 })],
  sed: [people(62, "El pueblo quiere ver a sus animales.")],
  eloasis: [goal(nearlyPerfect("camello", 2), "Ahora, que mis camellos olviden la sed.")],
  gransequia: [lovely(45, "Ya casi llueve. Que la lluvia encuentre algo verde.")],
  lamanada: [more({ nu: 3 }, "Tres ñus seguían a las cebras. Viajan juntos.")],
  cuelloslargos: [goal(newPhoto("jirafa"), "El periódico no tiene cámara. ¿Le sacas la foto?")],
  masterreno: [goal(allCozy({ caballo: 2, burro: 2 }), "Ahora, que caballos y burros vivan igual de bien.")],
  elcazador: [more({ gacela: 4 }, "Cuatro gacelas llegaron corriendo. Con los leones no.", { water: 2 })],
  reydelasabana: [well(0.6, "La inspección también mira si están bien.")],

  elrio: [more({ carpincho: 3 }, "Traigo tres capibaras. También quieren río."), people(34, "Arreglé la barca y ya puedo traer gente. ¿La recibes?")],
  temporadadelluvias: [goal(bloomGoal(18), "Baja el río: donde hubo agua salen flores."), people(42, "Volvió el sol. La gente quiere ver la isla.")],
  eloso: [more({ ciervo: 4 }, "Bajaron dos ciervos más. Que tampoco se mojen."), people(50, "En el puerto todos hablan del oso pescador.")],
  eltigre: [more({ tapir: 3 }, "Detrás nadaron tres tapires. Quieren orilla, sin tigre."), people(70, "Nadie cree que haya un tigre.")],
  granrio: [well(0.5, "Están a salvo. Ahora falta que olviden la crecida."), people(44, "Los vecinos quieren ver a sus animales.")],
  losbabuinos: [people(36, "Uno robó un sombrero y salió en la tapa. ¡Viene gente!"), goal(newPhoto("mono"), "Me falta la foto del ladrón de sombreros.")],
  elrinoceronte: [more({ cebra: 3 }, "Llegan tres cebras. A ellas les encanta que las miren.", { watched: 5 }), people(34, "El artículo sale mañana y todos querrán verlo.")],
  loquedicelagente: [lovely(85, "Un señor me dijo: «Le falta verde». Anotado."), goal((game) => shownGoal("rinoceronte", game, 60), "Zoo lleno y rinoceronte en paz. ¿Se puede?")],
  elciervoreal: [people(44, "Preguntan por él. Muéstrales a los demás."), lovely(85, "La portada será tu zoo, no el ciervo.")],
  elpanda: [goal((game) => shownGoal("panda", game, 140), "Vienen por el panda. Que lo vean sin cansarlo.")],

  loscarpinchos: [more({ ciervopantano: 2 }, "Con ellos venían dos ciervos. Se conocen de siempre."), people(30, "En el pueblo todos quieren ver a los capibaras.")],
  patasenelagua: [swap("carpincho", { flamenco: 6 }, "Los capibaras vuelven al humedal. Llegan seis flamencos."), people(42, "Los flamencos frenan hasta a los camiones.")],
  eltapir: [more({ carpincho: 3 }, "Tres capibaras: nadie es más tranquilo."), people(26, "Vienen a verlo. Que hablen en voz baja.")],
  losquenosemojan: [more({ oveja: 4 }, "Cuatro ovejas empapadas. Compra otro bebedero.", { water: 1 }), people(44, "Ya se puede pasar por el camino. Vendrá gente.")],
  elgranestero: [well(0.6, "Mañana llegan los que deciden. Que los vean felices."), people(70, "Hoy se vota. Cuanta más gente, mejor.")],
  losrenos: [more({ pinguino: 4 }, "Cuatro pingüinos en mi trineo. ¡Si son de la Patagonia!"), people(40, "Los niños del pueblo nunca han visto un reno.")],
  lamanadaylobos: [more({ bisonte: 3 }, "Cruzaron tres bisontes. También temen al lobo."), people(38, "La gente viene a oír aullar a los lobos.")],
  elosopolar: [more({ pinguino: 4 }, "Cuatro pingüinos piden sitio. Con el oso no."), people(30, "Todos quieren ver nadar al oso.")],
  oladecalor: [more({ pinguino: 5 }, "Cinco pingüinos acalorados. Con el oso no."), people(32, "Bajó el calor y la gente se anima a salir.")],
  laexpedicion: [well(0.6, "La expedición lo mide todo. Que esté perfecto."), people(76, "La noticia ya salió. Vienen a ver el polo.")],

  eljaguar: [more({ mono: 4 }, "Llegan cuatro babuinos de África. No con el jaguar."), swap("mono", { lemur: 5 }, "Los babuinos ya tienen reserva. Llegan cinco lémures."), people(32, "Que la gente vea lo que está a punto de perder.")],
  losgorilas: [more({ tapir: 1 }, "Un tapir perdido llegó hasta la puerta."), well(0.6, "Los gorilas comen, pero no juegan. Algo les falta."), people(28, "Ahora sí: que vengan a conocer a la familia.")],
  escapistas: [swap("jaguar", { lemur: 5 }, "El jaguar vuelve a su selva. Llegan cinco lémures."), well(0.6, "Una noche sin fugas. Vamos por más."), people(38, "Hay gente esperando a ver quién se escapa.")],
  lasombradelaselva: [more({ mono: 4 }, "Cuatro babuinos también buscan sombra."), swap("mono", { gorila: 2 }, "Los babuinos vuelven a su sabana. Llegan dos gorilas."), people(26, "Bajo los árboles se está tan bien que nadie se va.")],
  corazondelaselva: [well(0.5, "Vienen los de la empresa. Que vean una selva sana."), people(70, "Cuanta más gente la quiera, mejor.")],
  todoslosmundos: [well(0.5, "Mi hija dice que algunos están «más o menos»."), people(48, "Abrimos las puertas del parque.")],
  laentradacara: [lovely(72, "Si van a pagar más, que cada rincón valga la pena."), swap("cebra", { gacela: 4 }, "Las cebras vuelven con Amara. Llegan cuatro gacelas."), people(60, "Empieza la temporada. A ver cuántos vienen.")],
  findesemanalargo: [swap("cebra", { gacela: 4 }, "Segundo día: se van las cebras, llegan cuatro gacelas."), well(0.5, "Segunda noche. Tanta gente cansa a los animales."), people(54, "Tercer y último día, el más lleno de todos.")],
  lagranapertura: [well(0.5, "Llegó la prensa y mira de cerca."), people(152, "Ahora sí: se abren todas las puertas.")],
  elzoomasgrande: [well(0.5, "El más grande, listo. Falta lo difícil: el más feliz."), people(196, "Que venga el mundo.")],

  latortugacentenaria: [more({ flamenco: 6 }, "Seis flamencos bajaron a descansar y no quieren irse."), swap("flamenco", { pinguino: 4 }, "Se van los flamencos. Llegan cuatro pingüinos."), people(48, "Llegó el barco de los paseos.")],
  pataslargas: [more({ pinguino: 5 }, "Cinco pingüinos en la playa. Tampoco preguntes."), well(0.6, "Un flamenco sano es más rosa. Que se note desde lejos."), people(54, "Los colores se ven desde el barco.")],
  lacolonia: [more({ flamenco: 6 }, "Seis flamencos vinieron a mirar y se quedaron."), swap("flamenco", { tortuga: 3 }, "Se van los flamencos. Llegan tres tortugas viejas."), people(36, "La fila de pingüinos ya es famosa.")],
  solyescamas: [more({ flamenco: 6 }, "Seis flamencos buscan laguna. Sin el cocodrilo, claro."), well(0.5, "También quien da miedo merece estar cómodo."), people(48, "Vienen por el miedo y se van con ternura.")],
  elfaro: [well(0.5, "Falta un día. Que no le falte nada a nadie."), people(94, "Es la noche. Enciende todo.")],
  lunallena: [more({ zorro: 2 }, "Dos zorros miran desde la oscuridad. Diles que pasen."), swap("zorro", { lemur: 5 }, "Los zorros vuelven con Samir. Llegan cinco lémures."), people(34, "Ahora que hay luz, la gente se anima.")],
  elpandarojo: [more({ koala: 3 }, "Llegan tres koalas en ambulancia. Vienen cansados."), swap("koala", { lemur: 5 }, "Los koalas pasan a la clínica. Llegan cinco lémures."), people(36, "Vienen en voz baja, para no asustarlo.")],
  lasiestadelkoala: [more({ zorro: 2 }, "Dos zorros huyeron del incendio. No harán ruido."), well(0.6, "Comer no basta para curarse. Hay que dormir tranquilo."), people(46, "La gente dona eucaliptos para ellos.")],
  nochedefaroles: [more({ mapache: 3 }, "Tres mapaches vienen por las sobras de la fiesta."), swap("mapache", { koala: 3 }, "Los mapaches ya cenaron. Llegan tres koalas."), people(44, "Los faroles se ven desde la ciudad.")],
  lagrannoche: [well(0.5, "Falta una hora. Mira uno por uno que estén bien."), people(146, "La ciudad viene caminando con linternas.")],
  paraarriba: [more({ cabra: 3 }, "Tres cabras quieren ver quién sube más."), swap("cabra", { llama: 3 }, "Bajan las cabras. Suben tres llamas cargadas."), people(30, "Las llamas conocen el camino y traen gente.")],
  lacima: [more({ alpaca: 3 }, "Tres alpacas sin pastor. Aparte del leopardo."), swap("alpaca", { llama: 3 }, "Volvió el pastor por sus alpacas. Llegan tres llamas."), people(26, "Suben a ver si aparece el leopardo. Paciencia.")],
  vecinosapretados: [lovely(58, "Pequeño no quiere decir feo. Que dé gusto mirarlo."), people(50, "Hicieron un puente. Vuelve la gente.")],
  elmirador: [more({ cabra: 3 }, "Tres cabras quieren el mejor balcón de la montaña."), people(40, "El sendero está listo. Que suban.")],
  lacumbre: [well(0.6, "Rosa está en camino. Quiere verlos felices."), people(136, "Rosa invitó a todos los que ayudaste.")],
  elpangolin: [more({ conejo: 4 }, "Cuatro conejos los siguieron sin hacer ruido."), people(28, "La gente quiere conocerlos. Que miren de lejos.")],
  elokapi: [more({ pangolin: 2 }, "Hallaron dos pangolines en una maleta."), people(36, "Vienen a ver al «caballo rayado». Ya les explicaré.")],
  ellince: [more({ okapi: 2 }, "Otro refugio no da abasto. Llegan dos okapis."), people(40, "La cría ya abrió los ojos. Todos quieren verla.")],
  silencio: [lovely(52, "Ya no hay ruido. Ahora, que sea un lugar bonito."), people(44, "Les pedí que vinieran de puntillas. Vinieron.")],
  elrefugio: [well(0.6, "Que ninguno dependa de la suerte. Míralos uno por uno."), people(138, "Hoy les ponemos nombre a las crías. Vienen todos.")],

  laszanahorias: [more({ pony: 2 }, "Dos ponis olieron el alimento desde el camino."), goal(everyoneFed(4), "Hay quien todavía no probó nada. Que coman todos.")],
  losquepasean: [goal(looseFed(3), "La gente quiere darles de comer a los que andan sueltos."), lovely(55, "Tanto paseo merece un lugar más bonito.")],
};

const CARE = ["o:agua", "o:comida", "p:pasto", "p:tierra", "p:arena", "p:roca", "recinto", "d:arbusto", "d:arbol", "borrar"];
const GRANT = { well: 700, crowd: 500, beauty: 500, photo: 500, comfy: 700 };
const CARROTS = new Set(["feeding", "loose"]);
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
  const { kind, beat, wants = null, out = null, water = 0, watched = 0 } = spec;
  if (wants) {
    const total = Object.values(wants).reduce((a, b) => a + b, 0);
    const have = (S) => Object.entries(wants).reduce((sum, [sp, n]) => sum + Math.min(n, game.happy(S, sp)), 0);
    const left = (S) => (out ? S.anims.filter((a) => a.sp === out).length : 0);
    return {
      kind, beat, wants, out, water, watched, grant: grantOf(wants), cast: Object.keys(wants),
      asks: out ? "renew" : undefined,
      t: listed(wants) + (total === 1 ? " feliz" : " felices") + (watched ? " con " + watched + " miradas" : ""),
      leaves: out ? { sprite: out, name: nameOf(out, 2), feminine: SP[out].art === "una" } : null,
      tools: [...Object.keys(wants).map((sp) => "a:" + sp), ...CARE, ...Object.keys(wants).flatMap((sp) => Object.keys(SP[sp].terr).map((floor) => "p:" + floor))],
      ok: (S) => have(S) >= total && left(S) === 0 && (!watched || game.looksAt(Object.keys(wants)[0]) >= watched),
      prog: (S) => have(S) + "/" + total,
    };
  }
  if (kind === "goal") {
    const wanted = spec.make(game);
    const cast = wanted.snap ? [wanted.snap] : wanted.kinds || [];
    const floors = cast.flatMap((sp) => Object.keys(SP[sp].terr)).map((floor) => "p:" + floor);
    return { ...wanted, kind, beat, water, cast, tools: [...CARE, ...new Set(floors), ...cast.map((sp) => "a:" + sp)], grant: GRANT[wanted.snap ? "photo" : "comfy"], ...(CARROTS.has(wanted.asks) ? { tools: [...CARE, "d:zanahorias"] } : {}) };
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
  const shade = level.wx === "calor" && reached.some((part) => part.cast.some((sp) => SP[sp].heat)) ? ["o:sombra"] : [];
  const tools = [...reached.flatMap((part) => part.tools), ...shade].filter((tool) => !(tool === "o:agua" && level.limits && !level.limits.agua && !water) && !(tool === "p:agua" && level.flood));
  return { ...level, edit: level.edit || opened, tools: [...new Set([...level.tools, ...tools])], limits: level.limits && { ...level.limits, agua: level.limits.agua + water } };
}
