import test from "node:test";
import assert from "node:assert/strict";
import { createCloudSave } from "../look-test/cloud-save.js";

const cloud = () => {
  const docs = new Map();
  return {
    docs,
    offline: false,
    writes: 0,
    list() {
      if (this.offline) return Promise.reject(new Error("offline"));
      return Promise.resolve([...docs].map(([key, doc]) => ({ key, ...doc })));
    },
    push(items) {
      if (this.offline) return Promise.reject(new Error("offline"));
      if (items.some(({ key, rev }) => rev !== (docs.get(key)?.rev || 0) + 1)) return Promise.reject(Object.assign(new Error("denied"), { stale: true }));
      items.forEach(({ key, ...doc }) => docs.set(key, doc));
      this.writes += items.length;
      return Promise.resolve();
    },
  };
};

const clock = { now: 1_000_000 };
const minutes = (count) => (clock.now += count * 60_000);

const device = (remote, uid = "guido") => {
  const data = new Map();
  let meta = {};
  const open = () =>
    createCloudSave({
      read: (key) => data.get(key) ?? null,
      write: (key, value) => data.set(key, value),
      keys: () => [...data.keys()],
      remote,
      loadMeta: () => JSON.parse(JSON.stringify(meta)),
      saveMeta: (next) => (meta = JSON.parse(JSON.stringify(next))),
      spareName: (name) => name + " (otra)",
      now: () => clock.now,
    });
  const it = {
    sync: open(),
    reopen: () => (it.sync = open()),
    get: (key) => (data.has(key) ? JSON.parse(data.get(key)) : null),
    set(key, value) {
      data.set(key, JSON.stringify(value));
      it.sync.touch(key);
    },
    async enter() {
      it.sync.bind(uid);
      const changed = await it.sync.pull();
      await it.sync.push();
      return changed;
    },
  };
  return it;
};

const stars = (...counts) => ({ seen: true, stars: Object.fromEntries(counts.map((count, i) => [i, count])), pass: {}, tries: {} });
const zoo = (money, animals = 1) => ({ lv: "free", zoo: "zoo-1", money, anims: Array.from({ length: animals }, (_, id) => ({ id })) });

test("lo jugado como invitado pasa a la cuenta y aparece en otro dispositivo", async () => {
  const remote = cloud();
  const desk = device(remote);
  desk.set("prog", stars(3, 3, 2));
  desk.set("s-2", { lv: 2, got: [true, true, false] });
  await desk.enter();
  const phone = device(remote);
  phone.set("prog", { stars: {}, seen: true, pass: {}, tries: {} });
  phone.set("s-0", { lv: 0, got: [] });
  const changed = await phone.enter();
  assert.deepEqual(phone.get("prog").stars, { 0: 3, 1: 3, 2: 2 });
  assert.equal(phone.get("s-2").got.length, 3);
  assert.ok(changed.includes("prog"));
});

test("sin internet en los dos, no se pierde ninguna estrella", async () => {
  const remote = cloud();
  const desk = device(remote);
  desk.set("prog", stars(1, 1));
  await desk.enter();
  const phone = device(remote);
  await phone.enter();
  minutes(10);
  desk.set("prog", stars(3, 1));
  phone.set("prog", stars(1, 2, 1));
  await phone.sync.push();
  desk.reopen();
  await desk.sync.push();
  await phone.sync.pull();
  assert.deepEqual(desk.get("prog").stars, { 0: 3, 1: 2, 2: 1 });
  assert.deepEqual(phone.get("prog").stars, { 0: 3, 1: 2, 2: 1 });
});

test("un zoo cambiado en dos lados deja las dos versiones", async () => {
  const remote = cloud();
  const desk = device(remote);
  desk.set("free-slots", [{ id: "zoo-1", name: "Mi zoo" }]);
  desk.set("s-free-zoo-1", zoo(100));
  await desk.enter();
  const phone = device(remote);
  await phone.enter();
  minutes(20);
  phone.set("s-free-zoo-1", zoo(200, 2));
  await phone.sync.push();
  minutes(20);
  desk.set("s-free-zoo-1", zoo(300, 3));
  await desk.sync.push();
  await phone.sync.pull();
  for (const place of [desk, phone]) {
    assert.deepEqual(place.get("free-slots").map((slot) => slot.name), ["Mi zoo", "Mi zoo (otra)"]);
    assert.equal(place.get("s-free-zoo-1").money, 300);
    assert.equal(place.get("s-free-zoo-1-2").money, 200);
    assert.equal(place.get("s-free-zoo-1-2").zoo, "zoo-1-2");
  }
  assert.deepEqual(desk.sync.pending(), []);
});

test("jugando a la vez en dos lados se frena en vez de pisar", async () => {
  const remote = cloud();
  const desk = device(remote);
  desk.set("s-free-zoo-1", zoo(100));
  await desk.enter();
  const phone = device(remote);
  await phone.enter();
  minutes(1);
  phone.set("s-free-zoo-1", zoo(150));
  await phone.sync.push("s-free-zoo-1");
  desk.set("s-free-zoo-1", zoo(110));
  assert.equal((await desk.sync.push("s-free-zoo-1")).parked, true);
  assert.equal(desk.get("s-free-zoo-1").money, 110);
  await desk.sync.pull();
  assert.equal(desk.get("s-free-zoo-1").money, 150);
  assert.equal(desk.get("free-slots"), null);
});

test("un cambio hecho mientras se sube no se da por guardado", async () => {
  const remote = cloud();
  const desk = device(remote);
  desk.set("tix", 1);
  desk.sync.bind("guido");
  const real = remote.push.bind(remote);
  remote.push = async (items) => {
    desk.set("tix", 2);
    remote.push = real;
    return real(items);
  };
  await desk.sync.push();
  assert.deepEqual(desk.sync.pending(), ["tix"]);
  await desk.sync.push();
  assert.equal(remote.docs.get("tix").v, "2");
});

test("sin internet queda pendiente y sube después de reabrir", async () => {
  const remote = cloud();
  const desk = device(remote);
  await desk.enter();
  remote.offline = true;
  desk.set("tix", 7);
  await assert.rejects(desk.sync.push());
  desk.reopen();
  remote.offline = false;
  await desk.sync.push();
  assert.equal(remote.docs.get("tix").v, "7");
});

test("los ajustes del dispositivo no suben y lo que no cambió no se vuelve a escribir", async () => {
  const remote = cloud();
  const desk = device(remote);
  desk.set("sound", false);
  desk.set("tix", 3);
  await desk.enter();
  await desk.sync.push();
  assert.deepEqual([...remote.docs.keys()], ["tix"]);
  assert.equal(remote.writes, 1);
});

test("un guardado demasiado grande no frena al resto", async () => {
  const remote = cloud();
  const desk = device(remote);
  desk.set("s-free-zoo-1", { anims: [], pad: "x".repeat(950_000) });
  desk.set("tix", 3);
  await desk.enter();
  assert.equal(remote.docs.get("tix").v, "3");
  assert.deepEqual(desk.sync.tooBig(), ["s-free-zoo-1"]);
});

test("un rechazo que no es por versión se informa y no entra en bucle", async () => {
  const remote = cloud();
  const desk = device(remote);
  desk.sync.bind("guido");
  desk.set("tix", 3);
  let tries = 0;
  remote.push = () => {
    tries++;
    return Promise.reject(Object.assign(new Error("denied"), { stale: true }));
  };
  await assert.rejects(desk.sync.push());
  assert.equal(tries, 1);
});

test("si la cuenta se eliminó en otro aparato, este no vuelve a subir la partida", async () => {
  const remote = cloud();
  const [phone, desk] = [device(remote), device(remote)];
  phone.set("prog", stars(3));
  await phone.enter();
  await desk.enter();
  remote.docs.clear();
  desk.set("prog", stars(3, 2));
  await assert.rejects(desk.sync.push(), { code: "auth/user-not-found" });
  assert.equal(desk.sync.uid, null);
  assert.equal(remote.docs.size, 0);
  assert.equal(desk.get("prog").stars[1], 2);
});

test("los tickets gastados en un aparato no vuelven por el otro", async () => {
  const remote = cloud();
  const [phone, desk] = [device(remote), device(remote)];
  phone.set("tix", 500);
  await phone.enter();
  await desk.enter();
  desk.set("tix", 503);
  phone.set("tix", 0);
  await phone.sync.push();
  await desk.sync.push();
  assert.equal(desk.get("tix"), 3);
});

test("un zoo eliminado en un aparato no reaparece por el otro", async () => {
  const remote = cloud();
  const [phone, desk] = [device(remote), device(remote)];
  phone.set("free-slots", [{ id: "a", name: "Uno" }, { id: "b", name: "Dos" }]);
  await phone.enter();
  await desk.enter();
  desk.set("free-slots", [{ id: "a", name: "Otro nombre" }, { id: "b", name: "Dos" }, { id: "c", name: "Tres" }]);
  phone.set("free-slots", [{ id: "a", name: "Uno" }]);
  await phone.sync.push();
  await desk.sync.push();
  assert.deepEqual(desk.get("free-slots").map((slot) => slot.id).sort(), ["a", "c"]);
});
