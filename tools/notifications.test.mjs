import test from "node:test";
import assert from "node:assert/strict";
import { createInbox } from "../look-test/notifications.js";

const steppedClock = () => {
  let now = 1000;
  return () => (now += 10);
};

test("un aviso nuevo queda sin leer y arriba de la lista", () => {
  const inbox = createInbox({ clock: steppedClock() });
  inbox.push({ key: "a", text: "Primero" });
  inbox.push({ key: "b", text: "Segundo" });
  assert.equal(inbox.unread(), 2);
  assert.deepEqual(inbox.list().map((item) => item.key), ["b", "a"]);
});

test("el mismo aviso se agrupa, cuenta y vuelve a quedar sin leer", () => {
  const inbox = createInbox({ clock: steppedClock() });
  inbox.push({ key: "sed", text: "Sed en el corral 1" });
  inbox.markAllRead();
  inbox.push({ key: "sed", text: "Sed en el corral 1" });
  assert.equal(inbox.list().length, 1);
  assert.equal(inbox.list()[0].count, 2);
  assert.equal(inbox.unread(), 1);
});

test("al agrupar, la gravedad solo sube", () => {
  const inbox = createInbox({ clock: steppedClock() });
  inbox.push({ key: "fuga", text: "Se escapó", tier: "alert" });
  inbox.push({ key: "fuga", text: "Se escapó", tier: "info" });
  assert.equal(inbox.list()[0].tier, "alert");
});

test("marcar como leídos pone el contador en cero", () => {
  const inbox = createInbox({ clock: steppedClock() });
  inbox.push({ key: "a", text: "A" });
  inbox.markAllRead();
  assert.equal(inbox.unread(), 0);
});

test("el historial no pasa del límite y descarta lo más viejo", () => {
  const inbox = createInbox({ limit: 3, clock: steppedClock() });
  for (const key of ["a", "b", "c", "d"]) inbox.push({ key, text: key });
  assert.deepEqual(inbox.list().map((item) => item.key), ["d", "c", "b"]);
});
