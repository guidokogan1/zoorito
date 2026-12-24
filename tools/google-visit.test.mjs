import test from "node:test";
import assert from "node:assert/strict";
import { leaveForGoogle, returnFromGoogle } from "../look-test/google-visit.js";

const clientId = "zoorito-client";
const phone = () => {
  const kept = new Map();
  const location = { origin: "https://zoorito.vercel.app", pathname: "/", search: "", hash: "", assign: (url) => (location.went = new URL(url)) };
  return {
    crypto: globalThis.crypto,
    location,
    addEventListener() {},
    history: { replaceState: () => (location.hash = "") },
    localStorage: { getItem: (key) => kept.get(key) ?? null, setItem: (key, value) => kept.set(key, value), removeItem: (key) => kept.delete(key) },
  };
};
const token = (claims) => ["", Buffer.from(JSON.stringify(claims)).toString("base64url"), ""].join(".");
const answer = (page, claims = {}, state = page.location.went.searchParams.get("state")) => {
  const nonce = page.location.went.searchParams.get("nonce");
  page.location.hash = "#" + new URLSearchParams({ state, id_token: token({ nonce, aud: clientId, sub: "7", name: "Sofía", ...claims }) });
};

test("the phone goes to Google and comes back with a proven answer", () => {
  const page = phone();
  leaveForGoogle({ purpose: "join", clientId, page });
  assert.equal(page.location.went.searchParams.get("redirect_uri"), "https://zoorito.vercel.app/");
  answer(page);
  const visit = returnFromGoogle({ clientId, page });
  assert.equal(visit.purpose, "join");
  assert.equal(visit.sub, "7");
  assert.equal(page.location.hash, "");
  answer(page);
  assert.equal(returnFromGoogle({ clientId, page }), null);
});

test("an answer nobody asked for is ignored and a foreign one is refused", () => {
  const page = phone();
  assert.equal(returnFromGoogle({ clientId, page }), null);
  leaveForGoogle({ purpose: "join", clientId, page });
  answer(page, {}, "otro");
  assert.equal(returnFromGoogle({ clientId, page }), null);
  for (const claims of [{ nonce: "otro" }, { aud: "otro" }]) {
    leaveForGoogle({ purpose: "join", clientId, page });
    answer(page, claims);
    assert.equal(returnFromGoogle({ clientId, page }).problem.code, "auth/visit");
  }
});

test("saying no at Google and coming back too late are told apart", () => {
  const page = phone();
  leaveForGoogle({ purpose: "erase", clientId, page });
  page.location.hash = "#error=access_denied&state=" + page.location.went.searchParams.get("state");
  assert.deepEqual([returnFromGoogle({ clientId, page })].map((v) => [v.purpose, v.problem.code]), [["erase", "auth/popup-closed-by-user"]]);
  leaveForGoogle({ purpose: "join", clientId, page, now: () => 0 });
  answer(page);
  assert.equal(returnFromGoogle({ clientId, page, now: () => 31 * 60_000 }).problem.code, "auth/visit");
});
