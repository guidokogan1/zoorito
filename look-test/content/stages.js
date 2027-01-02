import { SP, GROUP_MIN, minAreaM2 } from "../animal-catalog.js";
import { tilesFor } from "../scale.js";
import { PEN_TILE_PRICE } from "./economy.js";
import { strings } from "./strings.js";
import { allCozy, betterHome, bloomGoal, bothGoal, broughtGoal, dryGoal, everyoneFed, kindsGoal, nearlyPerfect, neighbourGoal, newPhoto, shownGoal } from "./goals.js";

const say = strings.stages;
const more = (wants, beat, extra = {}) => ({ kind: "more", wants, beat, ...extra });
const swap = (out, wants, beat) => ({ kind: "renew", out, wants, beat });
const people = (n, beat) => ({ kind: "crowd", n, beat });
const lovely = (n, beat) => ({ kind: "beauty", n, beat });
const goal = (make, beat, extra = {}) => ({ kind: "goal", make, beat, ...extra });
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
  eltigre: [more({ tapir: 3 }, "Detrás nadaron tres tapires. Quieren orilla, sin tigre."), people(60, "Nadie cree que haya un tigre.")],
  granrio: [well(0.5, "Están a salvo. Ahora falta que olviden la crecida."), people(44, "Los vecinos quieren ver a sus animales.")],
  losbabuinos: [people(36, "Uno robó un sombrero y salió en la tapa. ¡Viene gente!"), goal(newPhoto("mono"), "Me falta la foto del ladrón de sombreros.")],
  elrinoceronte: [more({ cebra: 3 }, "Llegan tres cebras. A ellas les encanta que las miren.", { watched: 5 }), people(34, "El artículo sale mañana y todos querrán verlo.")],
  loquedicelagente: [lovely(85, "Un señor me dijo: «Le falta verde». Anotado."), goal((game) => shownGoal("rinoceronte", game, 60), "Zoo lleno y rinoceronte en paz. ¿Se puede?")],
  elciervoreal: [people(44, "Preguntan por él. Muéstrales a los demás."), lovely(85, "La portada será tu zoo, no el ciervo.")],
  elpanda: [goal((game) => shownGoal("panda", game, 140), "Vienen por el panda. Que lo vean sin cansarlo.")],

  loscarpinchos: [more({ ciervopantano: 2 }, "Con ellos venían dos ciervos. Se conocen de siempre.")],
  patasenelagua: [more({ flamenco: 6 }, "Llegan seis flamencos. ¿Les alcanza el agua que queda?")],
  eltapir: [people(26, "Quieren conocerlo y no se deja ver. Que miren capibaras.")],
  losquenosemojan: [goal((game) => dryGoal({ asks: "wants", wants: { oveja: 4 }, kinds: ["oveja"], t: "4 ovejas secas y felices con lluvia", ok: (S) => game.happy(S, "oveja") >= 4, prog: (S) => Math.min(4, game.happy(S, "oveja")) + "/4" }), "Venían detrás cuatro ovejas. Tampoco se mojan.")],
  elgranestero: [well(0.6, "Mañana llegan los que deciden. Que los vean felices."), people(70, "Hoy se vota. Cuanta más gente, mejor.")],
  losrenos: [more({ pinguino: 4 }, "Cuatro pingüinos en mi trineo. ¡Si son de la Patagonia!")],
  lamanadaylobos: [more({ bisonte: 3 }, "Cruzaron tres bisontes. Al lobo le cortan el paso.")],
  elosopolar: [people(20, "Todos quieren ver nadar al oso.")],
  oladecalor: [more({ pinguino: 5 }, "Cinco pingüinos acalorados. Con el oso no.")],
  laexpedicion: [well(0.6, "La expedición lo mide todo. Que esté perfecto."), people(76, "La noticia ya salió. Vienen a ver el polo.")],

  eljaguar: [more({ mono: 4 }, "Se fue la máquina con su sombra. Crecieron tus árboles.", { keep: { jaguar: 1 } }), people(32, "Que la gente vea lo que está a punto de perder.")],
  losgorilas: [more({ tapir: 1 }, "Un tapir vio tu bosque desde lejos. Que le toque sombra.", { keep: { jaguar: 1 } }), people(28, "Ahora sí: que vengan a conocer a la familia.")],
  escapistas: [more({ lemur: 5 }, "Llegan cinco lémures. Y los arbolitos crecieron: ¡ojo!", { keep: { mono: 5 } }), people(38, "Hay gente esperando a ver quién se escapa.")],
  lasombradelaselva: [goal((game) => bothGoal({ wants: { mono: 4 }, kinds: ["mono"], t: "4 babuinos con sombra todo el día", ok: (S) => game.happy(S, "mono") >= 4 }), "Cuatro babuinos no duermen siesta: sombra todo el día.", { grant: { mono: 4 } }), people(26, "Bajo los árboles se está tan bien que nadie se va.")],
  corazondelaselva: [well(0.5, "Se fueron. Ahora la selva tiene que crecer sola."), people(70, "Cuanta más gente la quiera, mejor.")],
  todoslosmundos: [well(0.5, "Mi hija los visita a todos. Dice quién está mejor."), people(48, "Abrimos las puertas del parque.")],
  laentradacara: [more({ gacela: 4 }, "Llegan cuatro gacelas. Son tímidas hasta con los ricos.", { keep: { reno: 4 } }), people(60, "Empieza la temporada. A ver cuántos vienen.")],
  findesemanalargo: [more({ gacela: 4 }, "Segundo día: cuatro gacelas más. ¿Por dónde pasa la gente?"), people(58, "Tercer y último día, el más lleno de todos.")],
  lagranapertura: [well(0.8, "Llegó la prensa y mira de cerca."), more({ tigre: 1 }, "La sorpresa del día es un tigre. ¿Dónde lo pones?")],
  elzoomasgrande: [goal((game) => kindsGoal(10, game), "Que no falte nadie: diez especies, todas felices."), people(230, "Que venga el mundo.")],

  latortugacentenaria: [more({ flamenco: 6 }, "Seis flamencos piden quedarse. Tráelos y hazles casa."), swap("flamenco", { pinguino: 4 }, "Se van los flamencos. Llegan cuatro pingüinos."), goal(nearlyPerfect("tortuga", 4), "Falta la más vieja de todas. Que no les falte nada.", { grant: { tortuga: 4 } })],
  pataslargas: [more({ pinguino: 5 }, "Cinco pingüinos en la playa. Tampoco preguntes."), well(0.6, "Un flamenco sano es más rosa. Que se note desde lejos."), people(54, "Los colores se ven desde el barco.")],
  lacolonia: [more({ tortuga: 3 }, "Tres tortugas viejas quieren ver a los pingüinos."), well(0.5, "Un pingüino cómodo desfila mejor."), people(36, "La fila de pingüinos ya es famosa.")],
  solyescamas: [more({ avestruz: 2 }, "Llegan dos avestruces. Lejos del cocodrilo, por favor."), well(0.5, "También quien da miedo merece estar cómodo."), people(48, "Vienen por el miedo y se van con ternura.")],
  elfaro: [well(0.5, "Falta un día. Que no le falte nada a nadie."), people(94, "Es el último día del faro. Que vengan todos.")],
  lunallena: [more({ zorro: 2 }, "Dos zorros miran desde la oscuridad. Diles que pasen."), swap("zorro", { lemur: 5 }, "Los zorros se van a cazar lejos. Llegan cinco lémures."), goal(allCozy({ mapache: 3, lemur: 5 }), "Ya se sienten en casa. Que ninguno quiera irse.")],
  elpandarojo: [more({ koala: 3 }, "Llegan tres koalas en ambulancia. Vienen cansados."), swap("koala", { lemur: 5 }, "Los koalas pasan a la clínica. Llegan cinco lémures."), goal(betterHome("pandarojo", 3), "Llegó la mamá. Hazles la casa que soñaban.", { grant: { pandarojo: 3 }, arrives: "pandarojo" })],
  lasiestadelkoala: [more({ zorro: 2 }, "Dos zorros huyeron del incendio. No harán ruido."), well(0.6, "Comer no basta para curarse. Hay que dormir tranquilo."), people(42, "La gente dona eucaliptos para ellos.")],
  nochedefaroles: [more({ mapache: 3 }, "Tres mapaches vienen por las sobras de la fiesta."), swap("mapache", { koala: 3 }, "Los mapaches ya cenaron. Llegan tres koalas."), goal(neighbourGoal("zorro", "lemur", { zorro: 2, lemur: 5 }), "Ya son amigos: que vivan pegados, y los zorros sin luz.", { pitch: ["zorro"] })],
  lagrannoche: [well(0.5, "Falta una hora. Mira uno por uno que estén bien."), people(146, "La ciudad viene caminando con linternas.")],
  paraarriba: [more({ cabra: 3 }, "Tres cabras quieren ver quién sube más."), people(34, "Las cabras conocen el camino y traen gente.")],
  lacima: [more({ alpaca: 3 }, "Tres alpacas sin pastor. Aparte del leopardo."), people(40, "Suben a ver si aparece el leopardo. Paciencia.")],
  vecinosapretados: [lovely(95, "Caber no es todo. Que dé gusto quedarse."), goal(newPhoto("cabra"), "Nadie cree que una cabra viva feliz aquí. ¿Y una foto?")],
  elmirador: [more({ cabra: 3 }, "Tres cabras subieron detrás de la gente. Hazles lugar."), people(40, "El sendero está listo. Que suban.")],
  lacumbre: [well(0.6, "Rosa descansa arriba. Quiere verlos felices."), people(140, "Rosa invitó a todos los que ayudaste.")],
  elpangolin: [more({ conejo: 4 }, "Cuatro conejos los siguieron sin hacer ruido.")],
  elokapi: [more({ pangolin: 2 }, "Hallaron dos pangolines en una maleta.")],
  ellince: [more({ okapi: 2 }, "Otro refugio no da abasto. Llegan dos okapis.")],
  silencio: [people(52, "Les pedí que vinieran de puntillas. Vinieron.")],
  elrefugio: [more({ carpincho: 4 }, "Quedó lugar. Llegan cuatro capibaras sin laguna.")],

  laszanahorias: [more({ pony: 2 }, "Dos ponis olieron el alimento desde el camino."), goal(everyoneFed(4), "Un puesto y cuatro especies. Que coman todas.")],
  losquepasean: [goal(broughtGoal(3), "¿Me los traes hasta la huerta? Ven caminando.")],
};

const homeFor = (S, sp) => {
  const living = (pen) => S.anims.filter((a) => a.enc === pen.id && a.sp === sp).length;
  return S.encs.filter(living).sort((a, b) => living(b) - living(a))[0];
};
export function arrive(S, sp) {
  const home = homeFor(S, sp);
  if (home) S.anims.push({ id: ++S.nid, sp, enc: home.id });
}

const CARE = ["o:agua", "o:comida", "p:pasto", "p:tierra", "p:arena", "p:roca", "recinto", "d:arbusto", "d:arbol", "borrar"];
const GRANT = { well: 700, crowd: 500, beauty: 500, photo: 500, comfy: 700 };
const NOT_IN_JUNGLE = new Set(["o:sombra", "d:arbol", "d:pino"]);
const CARROTS = new Set(["feeding"]);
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
  const { kind, beat, wants: fresh = null, keep = {}, out = null, water = 0, watched = 0 } = spec;
  if (fresh) {
    const wants = { ...fresh, ...keep };
    const total = Object.values(wants).reduce((a, b) => a + b, 0);
    const have = (S) => Object.entries(wants).reduce((sum, [sp, n]) => sum + Math.min(n, game.happy(S, sp)), 0);
    const left = (S) => (out ? S.anims.filter((a) => a.sp === out).length : 0);
    return {
      kind, beat, wants, out, water, watched, grant: grantOf(fresh), cast: Object.keys(fresh),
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
    const cast = wanted.snap ? [wanted.snap] : wanted.kinds || wanted.pair || [];
    const floors = cast.flatMap((sp) => Object.keys(SP[sp].terr)).map((floor) => "p:" + floor);
    const part = { kind, beat, water, cast, tools: [...CARE, ...new Set(floors), ...cast.map((sp) => "a:" + sp)], grant: spec.grant ? grantOf(spec.grant) : GRANT[wanted.snap ? "photo" : "comfy"], ...(wanted.asks === "both" ? { begin: (S) => delete S.proof } : {}), ...(spec.arrives ? { begin: (S) => (wanted.begin?.(S), arrive(S, spec.arrives)) } : {}), ...(spec.pitch ? { pitch: spec.pitch } : {}), ...(CARROTS.has(wanted.asks) ? { tools: [...CARE, "d:zanahorias"] } : {}) };
    return Object.defineProperties(Object.defineProperties({}, Object.getOwnPropertyDescriptors(wanted)), Object.getOwnPropertyDescriptors(part));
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
  const tools = [...reached.flatMap((part) => part.tools), ...shade].filter((tool) => !(level.jungle && NOT_IN_JUNGLE.has(tool)) && !(tool === "o:agua" && level.limits && !level.limits.agua && !water) && !(tool === "p:agua" && (level.flood || level.marsh || level.thaw)));
  const pitch = reached.flatMap((part) => part.pitch || []);
  return { ...level, ...(pitch.length && { dim: { ...level.dim, pitch } }), edit: level.edit || opened, tools: [...new Set([...level.tools, ...tools])], limits: level.limits && { ...level.limits, agua: level.limits.agua + water } };
}
