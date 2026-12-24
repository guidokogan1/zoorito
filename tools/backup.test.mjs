import test from "node:test";
import assert from "node:assert/strict";
import { fileName, mergeProgress, packGame, readGame, summarize } from "../look-test/backup.js";

const game = {
  prog: { stars: { 0: 3, 1: 2 }, seen: true, pass: { 0: 1 } },
  "s-0": { lv: 0, money: 10 },
  "s-free-zoo-1": { lv: "free", money: 50 },
  "free-slots": [{ id: "zoo-1", name: "Mi zoo 1" }],
};

test("una copia ida y vuelta conserva la partida entera", () => {
  const back = readGame(packGame(game, 1234));
  assert.deepEqual(back.entries, game);
  assert.equal(back.savedAt, 1234);
  assert.deepEqual(back.summary, { levels: 2, stars: 5, zoos: 1 });
});

test("la copia no lleva ajustes del dispositivo ni claves desconocidas", () => {
  const back = readGame(packGame({ ...game, sound: false, __proto__x: 1, "s-../x": {} }));
  assert.deepEqual(Object.keys(back.entries).sort(), Object.keys(game).sort());
});

test("un archivo que no es de Zoorito se rechaza", () => {
  for (const text of ["", "hola", "[]", "null", "{}", '{"app":"zoorito"}', '{"app":"zoorito","format":1,"game":{}}'])
    assert.equal(readGame(text).error, "file");
});

test("una copia de una versión más nueva avisa en vez de romper", () => {
  assert.equal(readGame(JSON.stringify({ app: "zoorito", format: 9, game })).error, "newer");
  assert.equal(readGame(packGame(game), { canLoad: () => false }).error, "newer");
});

test("el resumen aguanta una partida vacía y el nombre lleva la fecha", () => {
  assert.deepEqual(summarize({}), { levels: 0, stars: 0, zoos: 0 });
  assert.equal(fileName(new Date("2026-12-24T10:00:00Z")), "zoorito-2026-12-24.json");
});

test("juntar dos progresos nunca pierde una estrella", () => {
  const phone = { stars: { 0: 3, 1: 1 }, pass: { 0: 1 }, seen: true };
  const laptop = { stars: { 1: 3, 2: 2 }, tries: { 2: 4 } };
  const both = mergeProgress(phone, laptop);
  assert.deepEqual(both.stars, { 0: 3, 1: 3, 2: 2 });
  assert.deepEqual(both.pass, { 0: 1 });
  assert.equal(both.seen, true);
  assert.deepEqual(mergeProgress(null, phone).stars, phone.stars);
  assert.deepEqual(mergeProgress({ stars: {} }, phone).stars, phone.stars);
});

test("una copia manipulada no puede meter código en la página", () => {
  const evil = '"><img src=x onerror=alert(1)>';
  const { entries } = readGame(
    JSON.stringify({
      app: "zoorito",
      format: 1,
      game: {
        ...game,
        avatar: evil,
        "s-0": { lv: 0, anims: [{ kind: evil }], [evil]: 1 },
        "free-slots": [{ id: evil, name: "malo" }, { id: "zoo-1", name: "Zoo de D'Artagnan & Cía" + evil }, null, { id: "zoo-2" }],
      },
    }),
  );
  assert.doesNotMatch(JSON.stringify([entries.avatar, entries["s-0"].anims[0].kind, ...Object.keys(entries["s-0"])]), /[<>`]|\\"/);
  assert.deepEqual(entries["free-slots"].map(({ id }) => id), ["zoo-1", "zoo-2"]);
  assert.ok(entries["free-slots"][0].name.startsWith("Zoo de D'Artagnan & Cía"));
  assert.equal(entries["free-slots"][1].name, "Mi zoo");
});
