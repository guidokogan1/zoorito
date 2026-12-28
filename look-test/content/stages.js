import { SP, GROUP_MIN, minAreaM2 } from "../animal-catalog.js";
import { tilesFor } from "../scale.js";
import { PEN_TILE_PRICE } from "./economy.js";
import { strings } from "./strings.js";

const say = strings.stages;
const more = (wants, beat, extra = {}) => ({ kind: "more", wants, beat, ...extra });
const swap = (out, wants, beat) => ({ kind: "renew", out, wants, beat });
const people = (n, beat) => ({ kind: "crowd", n, beat });
const lovely = (n, beat) => ({ kind: "beauty", n, beat });
const well = (share, beat, min = 8) => ({ kind: "well", share, min, beat });

export const STAGES = {
  elpozo: [more({ cabra: 3 }, "Tres cabras vinieron siguiendo a los camellos. Apareció agua para un bebedero más.", { water: 1 })],
  cabrasalsol: [more({ zorro: 2 }, "De noche aparecieron dos zorros con sed. Apareció agua para un bebedero más.", { water: 1 })],
  sed: [people(40, "El pueblo quiere ver a sus animales. Que vengan todos.")],
  eloasis: [lovely(52, "Están vivos, que ya es mucho. Ahora, que el oasis parezca un oasis.")],
  gransequia: [lovely(45, "Falta poco para la lluvia. Que cuando llegue haya algo verde que mojar.")],
  lamanada: [more({ nu: 3 }, "Tres ñus venían atrás de las cebras. Siempre viajan juntos.")],
  cuelloslargos: [people(46, "Se corrió la voz de las jirafas. Hay micros enteros en camino.")],
  masterreno: [lovely(45, "Comen y toman, pero siguen mirando la reja. Poneles algo lindo para mirar.")],
  elcazador: [more({ gacela: 4 }, "Cuatro gacelas llegaron corriendo. A los leones ni los quieren ver.")],
  reydelasabana: [well(0.6, "La inspección mira algo más: que estén bien, no sólo que estén.")],

  elrio: [more({ carpincho: 3 }, "Subí tres carpinchos a la barcaza. Les gusta el agua tanto como a los hipopótamos."), people(24, "Arreglé la lancha: puedo traer gente. ¿Los recibís?")],
  temporadadelluvias: [lovely(72, "Con tanta agua todo crece. Aprovechá y plantá."), people(42, "Dejó de llover un rato. Ahora sí, a llenarlo.")],
  eloso: [more({ ciervo: 3 }, "Del mismo bosque vienen tres ciervos. Bien lejos del oso, por favor."), people(24, "En el puerto todos hablan del oso pescador.")],
  eltigre: [more({ tapir: 1 }, "Atrás del tigre venía un tapir, muerto de miedo. Ponelo lejos."), people(22, "Nadie cree que hay un tigre. Que vengan y vean.")],
  granrio: [well(0.5, "A salvo están. Ahora falta que se olviden de la crecida."), people(44, "Los del pueblo inundado quieren volver a ver a sus animales.")],
  losbabuinos: [swap("oveja", { cabra: 4 }, "Las ovejas se asustan con tanto ruido y vuelven con Rosa. En su lugar vienen cabras."), people(36, "Salió la primera nota. Mañana hay fila.")],
  elrinoceronte: [more({ cebra: 3 }, "El rinoceronte está solo. Tres cebras le van a hacer compañía a la distancia."), swap("cebra", { gacela: 4 }, "Las cebras ya tienen lugar en la sabana de Amara. Ahora ayudemos a cuatro gacelas."), people(26, "La nota sale mañana. La gente va a querer verlo.")],
  loquedicelagente: [lovely(72, "Un señor me dijo: «está bien, pero le falta verde». Anotado."), people(56, "Ahora quiero preguntarle a mucha más gente.")],
  elciervoreal: [swap("alpaca", { llama: 3 }, "Las alpacas vuelven con la hermana de Rosa. Llegan tres llamas que necesitan casa."), people(38, "La tapa ya está en la calle. Prepará la entrada.")],
  elpanda: [well(0.5, "La gente que cuida al panda mira a todos los demás. Que estén igual de bien.")],

  loscarpinchos: [more({ ciervopantano: 2 }, "Dos ciervos de los pantanos venían con ellos. Se conocen de toda la vida."), people(30, "En el pueblo todos quieren ver a los carpinchos.")],
  patasenelagua: [swap("carpincho", { flamenco: 6 }, "Los carpinchos ya pueden volver al estero. Llega una bandada de flamencos a descansar."), people(42, "Seis flamencos juntos se ven desde la ruta. Están frenando los autos.")],
  eltapir: [more({ carpincho: 3 }, "Al tapir le hace bien tener vecinos tranquilos. Nadie más tranquilo que un carpincho."), people(26, "Vienen a verlo. Que hablen bajito.")],
  losquenosemojan: [more({ oveja: 4 }, "Cuatro ovejas empapadas vienen atrás de las cabras. Ellas también quieren piso seco.", { water: 1 }), people(44, "El camino ya se puede pasar. Va a venir gente.")],
  elgranestero: [well(0.6, "Los que deciden llegan mañana. Que vean animales de verdad contentos."), people(70, "Hoy se vota. Cuanta más gente, mejor.")],
  losrenos: [more({ pinguino: 4 }, "Cuatro pingüinos se colaron en el trineo. No me di cuenta hasta llegar."), people(40, "Los chicos del pueblo nunca vieron un reno.")],
  lamanadaylobos: [more({ bisonte: 3 }, "Se congeló el paso y cruzaron tres bisontes. Tan mansos como los renos, y también se asustan."), people(38, "Los lobos aúllan a la noche y la gente viene a escuchar.")],
  elosopolar: [more({ pinguino: 4 }, "Cuatro pingüinos piden lugar. Lejos del oso, que tiene hambre."), people(30, "Todos quieren ver nadar al oso.")],
  oladecalor: [more({ pinguino: 5 }, "Un barco dejó cinco pingüinos que tampoco aguantan el calor. Lejos del oso."), people(32, "Bajó un poco el calor. La gente se anima a salir.")],
  laexpedicion: [well(0.6, "La expedición mide todo: comida, agua, lugar. Que les dé perfecto."), people(76, "La noticia ya salió. Vienen a ver el polo.")],

  eljaguar: [more({ mono: 4 }, "Del mismo monte bajaron cuatro babuinos. Lejos del jaguar."), swap("mono", { lemur: 5 }, "Los babuinos ya tienen un monte protegido. Ahora hay cinco lémures sin casa."), people(32, "Quiero que la gente vea lo que se está perdiendo.")],
  losgorilas: [more({ tapir: 1 }, "Un tapir perdido llegó hasta la puerta."), well(0.6, "Los gorilas están, pero no juegan. Les falta algo."), people(28, "Ahora sí, que vengan a conocer a la familia.")],
  escapistas: [swap("jaguar", { lemur: 5 }, "El jaguar vuelve a un monte protegido. En su lugar, cinco lémures que también trepan."), well(0.6, "El que está cómodo no se escapa. Mejorales la casa."), people(38, "Hay gente esperando a ver si se escapa alguno.")],
  lasombradelaselva: [more({ mono: 4 }, "Cuatro babuinos buscan sombra también."), swap("mono", { gorila: 2 }, "Los babuinos vuelven a su monte. Llega una pareja de gorilas."), people(26, "Bajo los árboles se está tan bien que la gente se queda.")],
  corazondelaselva: [well(0.5, "Van a venir los de la empresa. Que vean cómo vive una selva sana."), people(70, "Cuanta más gente la quiera, más difícil talarla.")],
  todoslosmundos: [well(0.5, "Mi hija dice que algunos están «más o menos». Ella no se equivoca."), people(48, "Abrimos las puertas del parque.")],
  laentradacara: [lovely(72, "Si van a pagar más, que cada rincón valga la pena."), swap("cebra", { gacela: 4 }, "Las cebras vuelven a la sabana de Amara. Vienen cuatro gacelas."), people(60, "Empieza la temporada. A ver cuántos vienen.")],
  findesemanalargo: [swap("cebra", { gacela: 4 }, "Segundo día. Las cebras se van a la sabana y llegan cuatro gacelas."), well(0.5, "Tercer día. Con tanta gente, los animales necesitan estar más cómodos que nunca."), people(54, "Último día, el más lleno de todos.")],
  lagranapertura: [well(0.5, "Llegó la prensa de afuera y mira a los animales de cerca."), people(152, "Ahora sí: se abren todas las puertas.")],
  elzoomasgrande: [well(0.5, "El más grande, listo. Falta lo difícil: el más feliz."), people(196, "Que venga el mundo.")],

  latortugacentenaria: [more({ flamenco: 6 }, "Seis flamencos bajaron a la laguna y no se quieren ir."), swap("flamenco", { pinguino: 4 }, "Los flamencos siguen viaje. Una corriente trajo cuatro pingüinos perdidos."), people(48, "Llegó el barco de los paseos. Vienen a ver a las tortugas.")],
  pataslargas: [more({ pinguino: 5 }, "Amanecieron cinco pingüinos en la playa. Tampoco me preguntes cómo."), well(0.6, "Los flamencos se ponen rosas cuando están bien. Que se pongan bien rosas."), people(54, "Se ven los colores desde el barco.")],
  lacolonia: [more({ flamenco: 6 }, "Los flamencos vinieron a mirar a los pingüinos y se quedaron."), swap("flamenco", { tortuga: 3 }, "Los flamencos siguen viaje. Tres tortugas viejas salieron del mar."), people(36, "La fila de pingüinos ya es famosa.")],
  solyescamas: [more({ flamenco: 6 }, "Seis flamencos quieren laguna. Lejos del cocodrilo, claro."), well(0.5, "También el que da miedo merece estar cómodo."), people(48, "Vienen por el miedo y se van con ternura.")],
  elfaro: [well(0.5, "Falta un día. Que esta noche no le falte nada a nadie."), people(94, "Es la noche. Encendé todo.")],
  lunallena: [more({ zorro: 2 }, "Dos zorros miran desde la oscuridad. Deciles que pasen."), swap("zorro", { lemur: 5 }, "Los zorros vuelven con Samir. Cinco lémures no se pueden dormir."), people(34, "Ahora que hay luz, la gente se anima.")],
  elpandarojo: [more({ koala: 3 }, "Llegaron tres koalas en la ambulancia. Vienen cansados."), swap("koala", { lemur: 5 }, "Los koalas ya están curados y vuelven al bosque. Llegan cinco lémures."), people(36, "Vienen despacito, para no despertarlo.")],
  lasiestadelkoala: [more({ zorro: 2 }, "Dos zorros escaparon del mismo incendio. Prometen no hacer ruido."), well(0.6, "Para curarse no alcanza con comer. Hay que dormir tranquilo."), people(46, "La gente trae hojas para los koalas.")],
  nochedefaroles: [more({ mapache: 3 }, "Tres mapaches vinieron por las sobras de la fiesta."), swap("mapache", { koala: 3 }, "Los mapaches ya comieron y se van. Tres koalas buscan un lugar tranquilo."), people(44, "Los faroles se ven desde la ciudad.")],
  lagrannoche: [well(0.5, "Falta una hora. Mirá uno por uno que estén bien."), people(146, "La ciudad viene caminando con linternas.")],
  paraarriba: [more({ cabra: 3 }, "Tres cabras subieron atrás de los íbices, a ver quién llega más alto."), swap("cabra", { llama: 3 }, "Las cabras bajan al valle. Suben tres llamas cargadas."), people(30, "Las llamas conocen el camino y traen gente.")],
  lacima: [more({ alpaca: 3 }, "Hace frío y tres alpacas se quedaron sin pastor. Lejos del leopardo."), swap("alpaca", { llama: 3 }, "Apareció el pastor y se lleva a sus alpacas. Tres llamas necesitan lugar."), people(26, "Suben a ver si aparece el leopardo. Llevá paciencia.")],
  vecinosapretados: [lovely(58, "Chico no quiere decir feo. Que dé gusto mirarlo."), people(50, "Hicieron un puente sobre la ruta. Vuelve a pasar gente.")],
  elmirador: [more({ cabra: 3 }, "Tres cabras quieren el mejor balcón de la montaña."), people(40, "El sendero está listo. Que suban.")],
  lacumbre: [well(0.6, "Rosa ya está en camino. Quiere verlos contentos, a cada uno."), people(136, "Rosa invitó a todos: Tomás, Samir, Amara, Beto, Lina… Todos los que ayudaste.")],
  elpangolin: [more({ conejo: 4 }, "Cuatro conejos vinieron atrás, sin hacer ni un ruido."), people(28, "La gente quiere conocerlo. Que miren de lejos.")],
  elokapi: [more({ pangolin: 2 }, "Encontraron otros dos pangolines en una valija. Necesitan casa."), people(36, "Vienen a ver al caballo rayado. Ya les voy a explicar.")],
  ellince: [more({ okapi: 2 }, "Otro refugio se quedó sin lugar. Mandan dos okapis."), people(40, "La cría ya abrió los ojos. Todos quieren verla.")],
  silencio: [lovely(52, "Ya no hay ruido. Ahora que sea un lugar lindo para quedarse."), people(44, "Les pedí que vengan en puntas de pie. Vinieron.")],
  elrefugio: [well(0.6, "Que ninguno dependa de la suerte. Miralos uno por uno."), people(138, "Hoy les ponemos nombre a las crías. Vienen todos.")],
};

const CARE = ["o:agua", "o:comida", "p:pasto", "p:tierra", "p:arena", "p:roca", "recinto", "d:arbusto", "d:arbol", "borrar"];
const GRANT = { well: 700, crowd: 500, beauty: 500 };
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
