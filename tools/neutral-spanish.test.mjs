import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const root = new URL("../look-test/", import.meta.url);
const SKIPPED = new Set(["lib", "m", "sprites", "screens", "cast", "ui-lab"]);

const VOSEO = `
  abrí abrila abrís acabás acercá activá agrandá agrandalo agregá agregás aguantá alejá andá apretá armá
  armale armás arrancá arrancás arrastrá arreglá arrepentís atrapala atrapalo bajá bajala bajalo borrá borralo
  borrás buscá buscalo cambiá caminá cargá cerrá cobrás combiná comprá comprás comprobá conectá confirmá
  construí construís contratá contratalo contratás copiá creá cuidá cuidás cumplís decí deciles decime decorá
  dejá dejala dejale dejalo dejás desbloqueás descargá deshacé despedí dibujá dibujales dibujalo dibujás
  ejecutá elegí elegilo elegís empezá entrá entrás equipalo escribí escuchá esperá evitá explicá ganás gastá
  gastás girá giralo guardá guardás hacé hacele haceles hacelo hacés iniciá intentá jugá jugás juntá leé
  levantá levantás llamá llegá llevá llevalo llevás lográs mandá mantené marcá mejorá mejorales mirá miralos
  mostrá mostrales mové movelo movés mudala mudalo necesitás pagás pasá pasás pausalo pedí pediste pensá
  perdés permití pintá pintale pintalo planeá podés poné poneles ponelo ponelos ponés probá probalo quedás
  querés quitá recargá recaudás recordá reservá revisá sabés sacá sacale salí seguí seguís sentís separá
  separala separalos soltá soltás sos subí subila sumá sumale sumales sumalo sumás tardás tenés terminá tocá
  tocala tocalo tocalos tocás tomá traé traelo traelos traés trazá ubicá usá usala usalo usás vendé vendelo
  vendés vení verificá volá volvé volvés vos
`;

const BANNED = [
  "plata", "piso", "cerco", "cercos", "cuadradito", "cuadraditos", "casillero", "casilleros", "baldosa", "baldosas",
  "globito", "globitos", "carpincho", "carpinchos", "estero", "esteros", "bañado", "bañados", "tacho", "tachos",
  "acá", "allá", "adentro", "afuera", "lindo", "linda", "lindos", "lindas", "mudar", "mudado", "mudaste", "achicar",
  "recauda", "recaudan", "recaudado", "recaudación", "boletería", "intendenta", "intendencia", "baqueana", "lanchero",
  "lancha", "micro", "lapicera", "cañería", "canilla", "pileta", "piletas", "valija", "feriado", "cantero", "calesita", "calesitas", "molinetes",
  "cortaderas", "bonetes", "torta", "tortas", "gorritos", "velitas", "celeste", "celular", "compu", "capaz que", "bicho",
  "un montón", "de a uno", "de a dos", "a la noche", "a la tarde", "se largó", "te trabaste", "sale caro", "salen baratos",
  "sólo",
];

const TOLD_IN_PAST = ["Subí a mi barcaza", "Seguí a este jaguar", "Les pedí que"];

const LETTER = "a-zA-ZáéíóúüñÁÉÍÓÚÜÑ";
const START = `(?<![${LETTER}\\w\\-.$])`;
const END = `(?![${LETTER}\\w\\-])`;
const anyOf = (words, flags) => new RegExp(START + "(" + words.join("|") + ")" + END, flags);
const capital = (word) => word[0].toUpperCase() + word.slice(1);

const voseo = anyOf(VOSEO.trim().split(/\s+/).flatMap((word) => [word, capital(word)]), "g");
const prose = anyOf(BANNED, "g");
const title = anyOf(BANNED.map(capital), "g");
const besideWords = (line, at, word) => !/^\s*:/.test(line.slice(at + word.length)) && (new RegExp(`[${LETTER},.:;!?»] $`).test(line.slice(0, at)) || new RegExp(`^(<[^>]*>)?[,.:;!?]? [${LETTER}$¿¡]`).test(line.slice(at + word.length)));

function oddWords(text) {
  const found = [];
  text.replaceAll("\\u00a0", " ").split("\n").forEach((raw, i) => {
    if (/^\s*\/\//.test(raw)) return;
    const line = TOLD_IN_PAST.reduce((left, phrase) => left.replace(phrase, ""), raw);
    for (const { 0: word } of line.matchAll(voseo)) found.push(i + 1 + " " + word);
    for (const { 0: word } of line.matchAll(title)) found.push(i + 1 + " " + word);
    for (const { 0: word, index } of line.matchAll(prose)) if (besideWords(line, index, word)) found.push(i + 1 + " " + word);
  });
  return found;
}

function filesIn(dir) {
  return readdirSync(new URL(dir || "./", root), { withFileTypes: true }).flatMap((entry) => {
    if (entry.isDirectory()) return SKIPPED.has(entry.name) ? [] : filesIn(dir + entry.name + "/");
    return /\.(js|html)$/.test(entry.name) ? [dir + entry.name] : [];
  });
}

test("los textos del juego hablan de tú y con palabras de todos los países", () => {
  const found = filesIn("").flatMap((file) => oddWords(readFileSync(new URL(file, root), "utf8")).map((where) => file + ":" + where));
  assert.deepEqual(found, [], "docs/guia-de-textos.md dice por qué palabra cambiarla");
});

test("el control encuentra el voseo y las palabras de un solo país, y deja pasar los nombres del código", () => {
  assert.deepEqual(oddWords('say("Tocá el corral")'), ["1 Tocá"]);
  assert.deepEqual(oddWords('"Está sucio. Dibujalo de nuevo"'), ["1 Dibujalo"]);
  assert.deepEqual(oddWords('"No alcanza la plata."'), ["1 plata"]);
  assert.deepEqual(oddWords('label: "Plata"'), ["1 Plata"]);
  assert.deepEqual(oddWords('"3\\u00a0cuadraditos de roca"'), ["1 cuadraditos"]);
  assert.deepEqual(oddWords("S.failed = 'plata'; openCat('piso', pen); a:carpincho"), []);
  assert.deepEqual(oddWords('"Subí a verla. Toca el corral y después dale de comer."'.replace("Subí", "Subió")), []);
});
