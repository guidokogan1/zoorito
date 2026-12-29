import test from "node:test";
import assert from "node:assert/strict";
import { insideApp, forgetsVisits, copyText, keepStorage } from "../look-test/in-app.js";
import { GoogleButton } from "../look-test/ui/screen/account.js";
import { SavePanel } from "../look-test/ui/screen/save-panel.js";
import { photoFile, canShare, sharePhoto } from "../look-test/photo-card.js";
import { artOf, bringArt } from "../look-test/next-art.js";

const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) ";
const ANDROID = "Mozilla/5.0 (Linux; Android 15; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) ";
const SAFARI = IPHONE + "Version/18.5 Mobile/15E148 Safari/604.1";
const CHROME = ANDROID + "Chrome/143.0.0.0 Mobile Safari/537.36";
const MAC = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Safari/605.1.15";
const FIREFOX = "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:140.0) Gecko/20100101 Firefox/140.0";
const INSIDE = [
  IPHONE + "Mobile/15E148 Instagram 380.0.0.0 (iPhone15,2; iOS 18_5; es_LA; es; scale=3.00)",
  IPHONE + "Mobile/15E148 [FBAN/FBIOS;FBAV/480.0.0.0]",
  IPHONE + "Mobile/15E148 musical_ly_38.0.0 BytedanceWebview/d8a21c6",
  "Mozilla/5.0 (Linux; Android 15; Pixel 8; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/143.0.0.0 Mobile Safari/537.36",
];

test("reconoce los navegadores dentro de otra app y no confunde a los de verdad", () => {
  for (const userAgent of INSIDE) assert.ok(insideApp({ userAgent }), userAgent);
  for (const userAgent of [SAFARI, CHROME, MAC, FIREFOX]) assert.ok(!insideApp({ userAgent }), userAgent);
});

test("solo avisa del borrado donde el navegador borra", () => {
  assert.ok(forgetsVisits({ userAgent: SAFARI }));
  assert.ok(forgetsVisits({ userAgent: MAC }));
  assert.ok(!forgetsVisits({ userAgent: SAFARI, standalone: true }));
  for (const userAgent of [CHROME, FIREFOX]) assert.ok(!forgetsVisits({ userAgent }), userAgent);
});

test("dentro de otra app no hay botón de Google, y sí el enlace para copiar", () => {
  assert.match(GoogleButton({ outside: true }), /id="copyLinkB"/);
  assert.doesNotMatch(GoogleButton({ outside: true }), /googleB/);
  assert.match(GoogleButton({ outside: false }), /id="googleB"[\s\S]*Menos de 13/);
  const panel = SavePanel({ summary: { levels: 1, stars: 2, zoos: 0 }, where: "device", join: true, outside: true, fragile: true });
  assert.match(panel, /copyLinkB/);
  assert.match(panel, /Safari o Chrome/);
});

test("copia el enlace aunque falte el portapapeles", async () => {
  const wrote = [];
  assert.equal(await copyText("x", { navigator: { clipboard: { writeText: async (text) => wrote.push(text) } } }), true);
  assert.deepEqual(wrote, ["x"]);
  const field = { select() {}, setSelectionRange() {}, remove() {} };
  const document = { createElement: () => field, body: { append() {} }, execCommand: () => true };
  assert.equal(await copyText("x", { navigator: {}, document }), true);
  assert.equal(field.value, "x");
});

test("pide conservar los datos sin molestar en Firefox", () => {
  let asked = 0;
  const storage = { persist: async () => asked++ };
  keepStorage({ userAgent: SAFARI, storage });
  keepStorage({ userAgent: FIREFOX, storage });
  keepStorage({ userAgent: SAFARI });
  assert.equal(asked, 1);
});

test("la foto se comparte como archivo y cerrar la hoja no es un error", async () => {
  const file = photoFile("data:image/jpeg;base64,AAEC", "mi-zoo.jpg");
  assert.equal(file.size, 3);
  assert.equal(file.type, "image/jpeg");
  assert.ok(!canShare(file, {}));
  assert.ok(canShare(file, { share() {}, canShare: ({ files }) => files[0] === file }));
  const fails = (name) => ({ share: async () => { throw Object.assign(new Error(name), { name }); } });
  assert.equal(await sharePhoto(file, "", { share: async () => {} }), "shared");
  assert.equal(await sharePhoto(file, "", fails("AbortError")), "closed");
  assert.equal(await sharePhoto(file, "", fails("NotAllowedError")), "failed");
});

test("trae los dibujos del nivel que viene, una vez y sin gastar datos si se pidió ahorrar", () => {
  const urls = artOf({ cast: ["cabra"], tools: ["a:cabra", "a:camello", "o:agua"] }, "samir");
  assert.deepEqual(urls, ["cast/samir.webp", "sprites/cabra.webp", "sprites/camello.webp"]);
  const asked = [];
  const page = (saveData) => ({ navigator: { connection: { saveData } }, Image: class { set src(url) { asked.push(url); } } });
  bringArt(urls, page(true));
  assert.equal(asked.length, 0);
  bringArt(urls, page(false));
  bringArt(urls, page(false));
  assert.deepEqual(asked, urls);
});
