import test from "node:test";
import assert from "node:assert/strict";
import { signature, findAgain } from "../look-test/focus-return.js";

const button = (attributes, shown = true) => ({
  id: attributes.id || "",
  hasAttribute: (name) => name in attributes,
  getAttribute: (name) => attributes[name] ?? null,
  getClientRects: () => (shown ? [{}] : []),
});
const page = (...buttons) => ({ querySelectorAll: () => buttons });

test("a redrawn button is found again by what it does, even when its label changed", () => {
  const before = button({ "data-t": "p:pasto", "aria-label": "Pasto, $10" });
  const after = button({ "data-t": "p:pasto", "aria-label": "Pasto, $12" });
  assert.equal(findAgain(page(button({ "data-t": "p:arena" }), after), signature(before)), after);
});

test("a button with only a label is found by its label", () => {
  const zoom = button({ "aria-label": "Acercar" });
  assert.equal(findAgain(page(button({ "aria-label": "Alejar" }), zoom), signature(zoom)), zoom);
});

test("a hidden button never takes the focus back", () => {
  const gone = button({ "data-t": "p:pasto" }, false);
  assert.equal(findAgain(page(gone), signature(gone)), null);
});

test("a button with nothing to tell it apart matches none", () => {
  assert.equal(findAgain(page(button({})), signature(button({}))), null);
});
