import test from "node:test";
import assert from "node:assert/strict";
import { createFlight, MAX_STEPS, plain } from "../look-test/feedback/flight.js";
import { changesBetween, footprint } from "../look-test/feedback/changes.js";
import { createWitness } from "../look-test/feedback/witness.js";
import { createStuckWatch } from "../look-test/feedback/stuck.js";
import { CAPS, TEXT_LETTERS, TOTAL, buildReport, bytesOf, newId, packSave, readReport, sizeOf, wrongIn } from "../look-test/feedback/report.js";
import { createOutbox } from "../look-test/feedback/outbox.js";
import { createLocalPost } from "../look-test/feedback/local-post.js";
import { caseStore, openCase, packCase } from "../look-test/feedback/case.js";
import { timelineOf } from "../look-test/feedback/timeline.js";
import { boardOf, readRow } from "../look-test/feedback/board.js";
import { nameOfLevel } from "../look-test/feedback/level-names.js";
import { windowName } from "../look-test/feedback/witness.js";
import { describeDevice } from "../look-test/feedback/device.js";
import { feedbackConfig } from "../look-test/feedback/config.js";
import { postHere } from "../look-test/feedback/desk.js";

const shelf = () => {
  const kept = new Map();
  return { kept, getItem: (key) => kept.get(key) ?? null, setItem: (key, value) => void kept.set(key, value) };
};
const nameOf = (tool) => ({ "a:caballo": "Caballo", "o:agua": "Bebedero", "p:pasto": "Pasto", camino: "Camino" })[tool] || tool;
const zoo = (more = {}) => ({ v: 5, lv: 11, money: 340, spent: 160, earned: 20, encs: [{ id: 11, c0: 4, r0: 2, w: 4, h: 3 }], terr: { "4,2": "pasto" }, objs: [], deco: [], paths: {}, anims: [{ id: 12, sp: "caballo", enc: 11 }], nid: 12, got: [false, false, false], ...more });
const report = (more = {}) =>
  buildReport({ kind: "broken", about: "pens", often: "always", text: "No me deja", level: 12, state: { name: "La sabana", money: 340, goals: [{ label: "2 leones felices", done: false, progress: "1 / 2" }] }, steps: [{ t: 3, k: "refused", w: "Corral", q: "No hay lugar", c: 4, r: 2 }], save: zoo(), ...more });

test("el buzón está apagado hasta que se llena la configuración", () => {
  if (!feedbackConfig.projectId) assert.equal(postHere({ place: { hostname: "zoorito.vercel.app", search: "?buzon" }, storage: shelf() }), null);
  assert.ok(postHere({ place: { hostname: "127.0.0.1", search: "?buzon" }, storage: shelf() }));
});

test("la grabadora guarda las últimas 60 acciones y el motivo de cada rechazo", async () => {
  let clock = 0;
  const flight = createFlight({ now: () => clock, where: () => [4, 2] });
  const toast = { show() {} };
  flight.listenTo(toast);
  for (let i = 0; i < 80; i++) {
    clock += 9000;
    flight.note("open", "Ventana " + i);
  }
  flight.missed("Corral");
  toast.show("No hay lugar", { status: "info" });
  await null;
  toast.show("Corral nuevo", { status: "info" });
  await null;
  const steps = flight.steps();
  assert.equal(steps.length, MAX_STEPS);
  assert.deepEqual(steps.at(-1), { t: 720, k: "refused", w: "Corral", q: "No hay lugar", c: 4, r: 2 });
  assert.equal(flight.refusals, 1);
});

test("un rechazo sin aviso y uno repetido también quedan", async () => {
  const flight = createFlight({ now: () => 0 });
  for (let i = 0; i < 3; i++) {
    flight.missed("Bebedero");
    await null;
  }
  assert.deepEqual(flight.steps(), [{ t: 0, k: "refused", w: "Bebedero", n: 3 }]);
  assert.equal(flight.refusals, 3);
});

test("la grabadora no guarda el nombre del zoo, correos ni código", () => {
  const flight = createFlight({ now: () => 0, names: () => ["Zoo de Mora"] });
  flight.note("open", "¿Eliminar Zoo de Mora?");
  flight.note("open", 'hola@correo.com <img src=x onerror="1">');
  flight.broke("Falla en https://zoorito.vercel.app/ui/game.js?clave=1:20:3", "https://zoorito.vercel.app/index.html 40");
  const told = JSON.stringify(flight.steps());
  assert.doesNotMatch(told, /Mora|correo\.com|<|clave|vercel/);
  assert.match(told, /¿Eliminar Mi zoo\?/);
  assert.match(told, /game\.js/);
  assert.equal(plain("x".repeat(200)).length, 90);
});

test("los nombres de los zoos se tapan enteros, del más largo al más corto", () => {
  const told = (words, names) => plain(words, { names });
  assert.equal(told("¿Eliminar Sofi Perez?", ["Sofi", "Sofi Perez"]), "¿Eliminar Mi zoo?");
  assert.equal(told("Sofi y Sofi Perez", ["Sofi", "Sofi Perez"]), "Mi zoo y Mi zoo");
  assert.equal(told("Eliminar Sofi ana@x.com", ["Sofi ana@x.com"]), "Eliminar Mi zoo");
  assert.equal(told("Eliminar Sofi ana@x.com", ["Sofi"]), "Eliminar Mi zoo …");
  assert.equal(told("Camino a la salida, zoo a.", ["a"]), "Camino Mi zoo la salida, zoo Mi zoo.");
  assert.equal(told("Mi zoo de (Ana)", ["zoo", "(Ana)"]), "Mi Mi zoo de Mi zoo");
  assert.equal(told("Eliminar Zoo", ["  ", ""]), "Eliminar Zoo");
});

test("un zoo eliminado o con otro nombre sigue tapado", () => {
  let names = ["Sofi"];
  const flight = createFlight({ now: () => 0, names: () => names });
  flight.note("open", "Más");
  names = ["Otro"];
  flight.note("open", "Sofi, eliminado");
  assert.deepEqual(flight.steps().map(({ w }) => w), ["Más", "Mi zoo, eliminado"]);
});

test("las direcciones pierden su consulta aunque no tengan ruta", () => {
  const flight = createFlight({ now: () => 0 });
  for (const at of ["https://zoorito.vercel.app?correo=ana", "https://zoorito.vercel.app#ana", "https://zoorito.vercel.app/?ana=1", "blob:https://zoorito.vercel.app/x.js?ana#ana"]) flight.broke("Falla en " + at);
  assert.doesNotMatch(JSON.stringify(flight.steps()), /ana/);
});

test("las ventanas de los zoos se anotan con un nombre fijo", () => {
  const zoos = { rename: "Cambiar nombre", remove: "Eliminar zoo", fresh: "Nuevo zoo" };
  const box = (found) => ({ querySelector: (query) => found[query] || null });
  const named = (found, title) => windowName(box(found), { title, zoos, versions: "Versiones" });
  assert.equal(named({ "#versionsBack": {} }, "Sofi"), "Versiones");
  assert.equal(named({ "#zooRename": {} }, "Sofi"), "Cambiar nombre");
  assert.equal(named({ "#zooRename": {} }, "Nuevo zoo"), "Nuevo zoo");
  assert.equal(named({ "#confirmAction": { textContent: "Eliminar zoo" } }, "¿Eliminar Sofi?"), "Eliminar zoo");
  assert.equal(named({ "#confirmAction": { textContent: "Reiniciar" } }, "¿Reiniciar el nivel?"), "¿Reiniciar el nivel?");
});

test("el lector usa el nombre de nivel del juego y nunca el del mensaje", () => {
  assert.equal(nameOfLevel("1"), "Primer corral");
  assert.equal(nameOfLevel("999"), "");
  assert.equal(nameOfLevel("constructor"), "");
  const row = readRow({ id: "a".repeat(20), kind: "like", level: "12", about: "pens", often: "always", text: "x", name: "<b>", at: 5 });
  assert.deepEqual(row, { id: "a".repeat(20), kind: "like", level: "12", about: "", often: "", text: "x", at: 5 });
  assert.deepEqual(Object.keys(boardOf([row]).groups[0]).sort(), ["kinds", "level", "rows"]);
});

test("los cambios del zoo se cuentan por tipo, con su casilla", () => {
  const after = zoo({
    encs: [{ id: 11, c0: 4, r0: 2, w: 5, h: 3 }, { id: 13, c0: 0, r0: 0, w: 2, h: 2 }],
    anims: [{ id: 14, sp: "caballo", enc: 13 }],
    terr: { "4,2": "pasto", "5,2": "pasto", "6,2": "pasto" },
    objs: [{ t: "agua", c: 5, r: 3 }],
    paths: { "1,1": "arena" },
  });
  const told = changesBetween(footprint(zoo()), footprint(after), nameOf).map(({ kind, words, cell, count }) => [kind, words, cell?.join(), count].join(" "));
  assert.deepEqual(told, ["resize Corral 5×3 4,2 1", "put Corral 2×2 0,0 1", "put Caballo 0,0 1", "take Caballo 4,2 1", "put Bebedero 5,3 1", "paint Pasto 5,2 2", "put Camino 1,1 1"]);
});

test("el testigo mira solo cuando algo cambió y vuelve a empezar al deshacer", () => {
  let state = zoo();
  const flight = createFlight({ now: () => 0 });
  const witness = createWitness({ flight, state: () => state, nameOf });
  witness.level("Nivel 12");
  state.objs.push({ t: "agua", c: 5, r: 3 });
  witness.see({ hint: "Falta pasto", goals: ["2 leones", "Gasta poco"] });
  state.got[1] = true;
  witness.see({ hint: "Falta pasto", goals: ["2 leones", "Gasta poco"] });
  state = zoo();
  witness.undone();
  state.won = true;
  witness.see({ goals: [] });
  assert.deepEqual(flight.steps().map(({ k, w }) => k + " " + w), ["level Nivel 12", "put Bebedero", "hint Falta pasto", "goal Gasta poco", "undo ", "won "]);
});

test("la ayuda se ofrece una sola vez por nivel y nunca encima de otra ventana", () => {
  let told = [];
  const watch = createStuckWatch({ refusals: 3, quiet: 60, remember: (levels) => (told = levels) });
  const see = (more) => watch.see({ level: "4", progress: "a", missed: 0, seconds: 1, free: true, ...more });
  see();
  assert.equal(see({ missed: 2 }), null);
  assert.equal(see({ missed: 3, free: false }), null);
  assert.equal(see({ missed: 3 }), "refusals");
  assert.equal(see({ missed: 30 }), null);
  assert.deepEqual(told, ["4"]);
  see({ level: "5" });
  assert.equal(see({ level: "5", seconds: 59 }), null);
  assert.equal(see({ level: "5", seconds: 30, built: "algo nuevo" }), null);
  assert.equal(see({ level: "5", seconds: 30, built: "algo nuevo", progress: "b" }), null);
  assert.equal(see({ level: "5", seconds: 61, built: "algo nuevo", progress: "b" }), "quiet");
  see({ level: "free", waits: true });
  assert.equal(see({ level: "free", waits: true, seconds: 999 }), null);
  const again = createStuckWatch({ refusals: 1, told });
  again.see({ level: "4", progress: "a", missed: 0, seconds: 1, free: true });
  assert.equal(again.see({ level: "4", progress: "a", missed: 5, seconds: 1, free: true }), null);
});

test("un mensaje armado por el juego pasa su propio control y se puede releer", () => {
  const made = report();
  assert.equal(wrongIn(made), null);
  const back = readReport(made);
  assert.equal(back.zoo.anims.length, 1);
  assert.equal(back.zoo.lv, 11);
  assert.equal(back.state.goals[0].progress, "1 / 2");
  assert.deepEqual(timelineOf(back.steps).map(({ time, text }) => time + " " + text), ["0:00 Quiso usar Corral en 5,3 · «No hay lugar»"]);
});

test("los topes se cumplen aunque todo venga enorme", () => {
  const steps = Array.from({ length: 300 }, (_, t) => ({ t, k: "said", w: "ñ".repeat(90), q: "ñ".repeat(90) }));
  const big = report({ text: "ñ".repeat(9000), steps, shot: "data:image/jpeg;base64," + "A".repeat(81000), save: zoo({ terr: Object.fromEntries(Array.from({ length: 4000 }, (_, i) => [i + ",1", "pasto"])) }) });
  assert.equal(wrongIn(big), null);
  assert.equal(big.text.length, TEXT_LETTERS);
  assert.ok(sizeOf(big) < TOTAL, sizeOf(big));
  assert.equal(packSave(zoo({ terr: { a: "x".repeat(CAPS.save) } })), "");
  assert.equal(report({ shot: "data:image/jpeg;base64," + "A".repeat(90000) }).shot, "");
  assert.ok(bytesOf(big.log) <= CAPS.log);
  assert.ok(Object.values(CAPS).reduce((sum, cap) => sum + cap) < TOTAL);
});

test("el nombre del zoo y su código no viajan en la copia", () => {
  const made = report({ level: "free", save: zoo({ lv: "free", zoo: "zoo-mora-7", name: "Zoo de Mora" }) });
  assert.doesNotMatch(made.save, /mora/i);
  assert.equal(readReport(made).zoo.zoo, "zoo-1");
});

test("un mensaje hostil se rechaza o queda sin código", () => {
  const evil = '<img src=x onerror="alert(1)">';
  const made = report();
  assert.equal(wrongIn({ ...made, extra: 1 }), "fields");
  assert.equal(wrongIn({ ...made, kind: "constructor" }), "kind");
  assert.equal(wrongIn({ ...made, about: evil }), "about");
  assert.equal(wrongIn({ ...made, level: evil }), "level");
  assert.equal(wrongIn({ ...made, id: "../users" }), "format");
  assert.equal(wrongIn({ ...made, text: 5 }), "type");
  assert.equal(wrongIn({ ...made, shot: "data:image/svg+xml;base64,AAAA" }), "shot");
  assert.equal(wrongIn({ ...made, shot: "https://ejemplo.com/a.jpg" }), "shot");
  assert.equal(wrongIn({ ...made, save: "x".repeat(CAPS.save + 1) }), "save");
  assert.equal(wrongIn(null), "fields");
  const log = JSON.stringify([{ t: 1, k: "open", w: evil, q: { toString: 1 } }, { t: "x", k: "open" }, { t: 1, k: "__proto__" }, null, 7]);
  const state = JSON.stringify({ name: evil, money: "1e9", goals: [{ label: evil }, 3], device: { a: 1 } });
  const back = readReport({ ...made, log, state });
  assert.equal(back.steps.length, 1);
  assert.doesNotMatch(JSON.stringify([back.steps, back.state]), /[<>]/);
  assert.equal(back.state.money, null);
  for (const text of ["", "{", "[]", "null", "[[[", '{"lv":11}', JSON.stringify(zoo({ lv: 3 })), JSON.stringify(zoo({ encs: 5 })), JSON.stringify(zoo({ W: 9999 })), JSON.stringify(zoo({ v: 99 }))]) assert.equal(readReport({ ...made, save: text }).zoo, null, text.slice(0, 40));
  const odd = readReport({ ...made, save: JSON.stringify(zoo({ crew: [{ name: evil }], deco: [{ t: "arbol", c: 1, r: 1 }, { t: evil, c: "1", r: 1 }], anims: [{ id: 1, sp: "constructor", enc: 11 }] })) }).zoo;
  assert.doesNotMatch(JSON.stringify(odd), /[<>"]{2,}img|onerror="/);
  assert.equal(odd.deco.length, 1);
  assert.equal(odd.anims.length, 0);
});

test("el zoo de un mensaje vive en memoria y nunca toca la partida real", () => {
  const session = shelf();
  packCase(zoo(), session);
  const real = globalThis.localStorage;
  const touched = [];
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: new Proxy({}, { get: (_, key) => touched.push(key) }) });
  try {
    const store = caseStore(openCase(session), 70);
    assert.equal(store.get("last", 0), 11);
    assert.equal(store.get("s-11", null).money, 340);
    store.set("s-11", { money: 1 });
    store.set("prog", { stars: {} });
    assert.equal(store.get("s-11", null).money, 1);
    assert.equal(store.get("nada", 5), 5);
    assert.deepEqual(Object.keys(store).sort(), ["get", "set"]);
    assert.equal(openCase(session).money, 340);
    assert.equal(caseStore(null, 70).get("last", 9), 0);
    assert.equal(caseStore({ lv: 999 }, 70).get("last", 9), 0);
    assert.equal(caseStore(zoo({ lv: "free" }), 70).get("s-free-zoo-1", null).lv, "free");
  } finally {
    Object.defineProperty(globalThis, "localStorage", { configurable: true, value: real });
  }
  assert.deepEqual(touched, []);
});

test("sin conexión el mensaje espera y se envía una sola vez después", async () => {
  const storage = shelf();
  const arrived = [];
  let net = false;
  let clock = 1000;
  const post = { send: async (one) => (net ? arrived.push(one.id) : Promise.reject(Object.assign(new Error(), { code: "waiting" }))) };
  const box = createOutbox({ post, storage, now: () => clock });
  assert.equal(await box.submit(report()), "kept");
  assert.equal(await box.submit(report()), "kept");
  assert.equal(await box.submit(report()), "failed");
  net = true;
  await Promise.all([box.flush(), box.flush()]);
  assert.equal(arrived.length, 2);
  assert.equal(box.waiting, 0);
  for (let i = 0; i < 8; i++) assert.equal(await box.submit(report()), "sent");
  assert.equal(await box.submit(report()), "enough");
  clock += 864e5;
  assert.equal(await box.submit(report()), "sent");
  post.send = async () => Promise.reject(Object.assign(new Error(), { code: "refused" }));
  assert.equal(await box.submit(report()), "failed");
  storage.setItem("zoorito-buzon-salida", "{roto");
  assert.equal(box.waiting, 0);
});

test("la entrega de prueba lista, lee y elimina", async () => {
  const post = createLocalPost({ storage: shelf(), now: () => 7 });
  const made = report();
  await post.send(made);
  await post.send(made);
  const [row, ...rest] = (await post.list()).rows;
  assert.equal(rest.length, 0);
  assert.deepEqual([row.id, row.level, row.at, row.save], [made.id, "12", 7, undefined]);
  assert.deepEqual((await post.read(made.id)).report, made);
  let clock = 0;
  const paged = createLocalPost({ storage: shelf(), page: 2, now: () => ++clock });
  for (let i = 0; i < 5; i++) await paged.send(report());
  const seen = [];
  let next = null;
  do {
    const found = await paged.list(next);
    seen.push(...found.rows.map(({ id }) => id));
    next = found.next;
  } while (next);
  assert.equal(new Set(seen).size, 5);
  await paged.remove(seen.slice(0, 4));
  assert.equal((await paged.list()).rows.length, 1);
  await post.remove([made.id]);
  assert.deepEqual(await post.list(), { rows: [], next: null });
});

test("el dispositivo se cuenta sin datos de más", () => {
  assert.equal(describeDevice("Mozilla/5.0 (Linux; Android 14; SM-A145M Build/UP1A) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Mobile Safari/537.36"), "Android · Chrome 142");
  assert.equal(describeDevice("Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1"), "iPhone · Safari 18");
  assert.equal(describeDevice("raro"), "otro sistema · otro navegador");
  assert.match(newId(), /^[a-z0-9]{20}$/);
});
