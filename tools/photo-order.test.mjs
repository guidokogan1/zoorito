import test from "node:test";
import assert from "node:assert/strict";
import { photoOrder } from "../look-test/photo-order.js";

test("en las fotos, las crías salen con los de su especie y su corral", () => {
  const north = { id: 1 };
  const south = { id: 2 };
  const beast = (id, sp, enc, baby = false) => ({ id, sp, enc, baby });
  const herd = [beast(1, "oveja", north), beast(2, "oveja", north), beast(3, "cabra", south), beast(4, "cabra", north), beast(5, "oveja", north, true), beast(6, "cabra", south, true)];
  assert.deepEqual(photoOrder(herd).map(({ id }) => id), [5, 1, 2, 4, 6, 3]);
  assert.deepEqual(photoOrder([]), []);
});
