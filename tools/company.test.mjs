import test from "node:test";
import assert from "node:assert/strict";
import { SP } from "../look-test/animal-catalog.js";
import { clashIn, companionsOf, getsAlong, headcount } from "../look-test/company.js";

test("en el nivel Sed sólo conviven los de granja", () => {
  const offered = ["camello", "cabra", "zorro", "burro"];
  assert.deepEqual(companionsOf("cabra", offered), ["burro"]);
  assert.deepEqual(companionsOf("zorro", offered), []);
  assert.deepEqual(companionsOf("camello", offered), []);
});

test("llevarse bien es mutuo y nadie convive con un cazador", () => {
  for (const a of Object.keys(SP)) {
    for (const b of Object.keys(SP)) {
      assert.equal(getsAlong(a, b), getsAlong(b, a), a + " y " + b);
      if (a !== b && SP[a].predator) assert.equal(getsAlong(a, b), false, a + " y " + b);
    }
  }
});

test("un corral avisa con quién choca el animal nuevo", () => {
  assert.equal(clashIn("cabra", ["burro", "caballo"]), null);
  assert.equal(clashIn("cabra", ["camello"]), "camello");
  assert.equal(clashIn("cabra", []), null);
});

test("las crías se cuentan pero no piden lugar ni compañía aparte", () => {
  assert.deepEqual(headcount([{ sp: "tigre" }, { sp: "tigre", baby: true }]), { all: { tigre: 2 }, needs: { tigre: 1 } });
  assert.deepEqual(headcount([{ sp: "vaca", baby: true }]), { all: { vaca: 1 }, needs: { vaca: 1 } });
  assert.deepEqual(headcount([]), { all: {}, needs: {} });
});
