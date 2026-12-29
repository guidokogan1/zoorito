import test from "node:test";
import assert from "node:assert/strict";
import { BIN, EVERY, KEPT, createVersions, momentText } from "../look-test/versions.js";

const setup = () => {
  const docs = new Map();
  const clock = { now: 1_000_000 };
  const world = { docs, clock, offline: false, queue: [] };
  const online = () => {
    if (world.offline) throw new Error("offline");
  };
  const remote = {
    async list(ring) {
      online();
      return [...docs.values()].filter((doc) => doc.ring === ring);
    },
    async put(doc) {
      online();
      docs.set(doc.ring + "_" + doc.slot, doc);
    },
    async drop(shelf) {
      online();
      shelf.forEach((doc) => docs.delete(doc.ring + "_" + doc.slot));
    },
  };
  world.open = () => createVersions({ remote, loadQueue: () => world.queue, saveQueue: (queue) => (world.queue = queue), now: () => clock.now });
  return world;
};
const zoo = (v, ring = "zoo-1") => ({ ring, name: "Mi zoo", v: String(v) });
const values = async (versions, ring = "zoo-1") => (await versions.list(ring)).map((one) => one.v);

test("guarda una versión cada diez minutos de juego, no en cada cambio", async () => {
  const world = setup();
  const versions = world.open();
  await versions.offer(zoo(1));
  world.clock.now += EVERY / 2;
  await versions.offer(zoo(2));
  world.clock.now += EVERY / 2;
  await versions.offer(zoo(3));
  assert.deepEqual(await values(versions), ["3", "1"]);
});

test("se quedan las últimas diez y se pisa la más vieja, también en otro dispositivo", async () => {
  const world = setup();
  let versions = world.open();
  for (let turn = 1; turn <= KEPT + 3; turn++) {
    if (turn === 6) versions = world.open();
    world.clock.now += EVERY;
    await versions.offer(zoo(turn));
  }
  assert.equal(world.docs.size, KEPT);
  assert.deepEqual(await values(versions), ["13", "12", "11", "10", "9", "8", "7", "6", "5", "4"]);
});

test("no repite una versión igual a la última", async () => {
  const world = setup();
  const versions = world.open();
  await versions.offer(zoo(1));
  await versions.keep(zoo(1));
  assert.deepEqual(await values(versions), ["1"]);
});

test("dos versiones del mismo minuto son una, y dos zoos borrados son dos", async () => {
  const world = setup();
  const versions = world.open();
  await versions.offer(zoo(1));
  await versions.keep(zoo(2));
  assert.deepEqual(await values(versions), ["2"]);
  await versions.keep(zoo("a", BIN));
  await versions.keep(zoo("b", BIN));
  assert.equal((await versions.list(BIN)).length, 2);
});

test("un zoo borrado sin internet llega a la papelera al volver, aun si se cerró el juego", async () => {
  const world = setup();
  world.offline = true;
  await assert.rejects(world.open().keep(zoo("borrado", BIN)));
  assert.equal(world.queue.length, 1);
  world.offline = false;
  assert.deepEqual(await values(world.open(), BIN), ["borrado"]);
  assert.equal(world.queue.length, 0);
});

test("limpiar un zoo no toca los otros", async () => {
  const world = setup();
  const versions = world.open();
  await versions.offer(zoo("a"));
  await versions.offer(zoo("b", "zoo-2"));
  await versions.drop("zoo-1");
  assert.deepEqual(await values(versions), []);
  assert.deepEqual(await values(versions, "zoo-2"), ["b"]);
});

test("salir de la cuenta olvida lo pendiente", async () => {
  const world = setup();
  world.offline = true;
  const versions = world.open();
  await assert.rejects(versions.keep(zoo("x")));
  versions.forget();
  assert.equal(world.queue.length, 0);
});

test("los momentos se leen como hoy, ayer o el día", () => {
  const today = new Date(2026, 11, 24, 18, 0);
  assert.equal(momentText(new Date(2026, 11, 24, 9, 5), today), "Hoy, 09:05");
  assert.equal(momentText(new Date(2026, 11, 23, 22, 40), today), "Ayer, 22:40");
  assert.equal(momentText(new Date(2026, 11, 20, 8, 0), today), "20 de diciembre, 08:00");
});

test("dos aparatos abiertos a la vez no se pisan los momentos guardados", async () => {
  const world = setup();
  const [phone, desk] = [world.open(), world.open()];
  await phone.list("zoo-1");
  await desk.list("zoo-1");
  for (const [device, v] of [[phone, "a"], [desk, "b"], [phone, "c"], [desk, "d"]]) {
    world.clock.now += EVERY;
    await device.offer({ ring: "zoo-1", name: "Mi zoo", v });
  }
  assert.deepEqual([...world.docs.values()].map((doc) => doc.v).sort(), ["a", "b", "c", "d"]);
});
