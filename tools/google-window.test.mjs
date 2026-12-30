import test from "node:test";
import assert from "node:assert/strict";
import { openGoogleWindow } from "../look-test/google-window.js";

const pageWith = (popup) => {
  const calls = [];
  const open = (url) => (calls.push(url), popup);
  return { calls, open, navigator: {}, screen: { availWidth: 1000, availHeight: 800 } };
};
const popupLike = () => ({ closed: false, went: null, document: { body: {} }, location: { replace(url) { this.url = url; } }, close() { this.closed = true; } });

test("the window opens on the tap and Google's page lands in that same window", async () => {
  const popup = popupLike();
  const page = pageWith(popup);
  const { open } = page;
  const google = openGoogleWindow("Abriendo", page);
  assert.deepEqual(page.calls, [""]);
  const got = await google.use(async () => page.open("https://google"));
  assert.equal(got, popup);
  assert.equal(popup.location.url, "https://google");
  assert.deepEqual(page.calls, [""]);
  assert.equal(page.open, open);
});

test("a refused window is reported as blocked", () => {
  assert.throws(() => openGoogleWindow("Abriendo", pageWith(null)), { code: "auth/popup-blocked" });
});

test("an ad blocker that guards the page's open is reported as blocked before any window opens", () => {
  const page = pageWith(popupLike());
  const { open } = page;
  Object.defineProperty(page, "open", { get: () => open, set() { throw new ReferenceError("guarded"); } });
  assert.throws(() => openGoogleWindow("Abriendo", page), { code: "auth/popup-blocked" });
  assert.deepEqual(page.calls, []);
});

test("a window closed while waiting does not open another one", async () => {
  const popup = popupLike();
  const google = openGoogleWindow("Abriendo", pageWith(popup));
  popup.close();
  await assert.rejects(google.use(async () => assert.fail("must not enter")), { code: "auth/popup-closed-by-user" });
});

test("the page's own open comes back when entering fails", async () => {
  const page = pageWith(popupLike());
  const { open } = page;
  await assert.rejects(openGoogleWindow("Abriendo", page).use(async () => { throw new Error("no"); }));
  assert.equal(page.open, open);
});
