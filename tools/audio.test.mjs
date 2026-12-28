import test from "node:test";
import assert from "node:assert/strict";
import { createAudio } from "../look-test/audio.js";

const settle = () => new Promise((done) => setTimeout(done, 5));

function world({ broken = 0 } = {}) {
  const contexts = [];
  const listeners = {};
  let failures = broken;
  globalThis.document = { hidden: false, addEventListener: (name, fn) => (listeners[name] = fn) };
  globalThis.fetch = async () => (failures-- > 0 ? Promise.reject(new Error("sin red")) : { ok: true, arrayBuffer: async () => new ArrayBuffer(8) });
  const makeContext = () => {
    const ac = {
      state: "running",
      currentTime: 0,
      sources: [],
      decodeAudioData: async () => ({}),
      addEventListener() {},
      resume: async () => { if (!ac.locked) ac.state = "running"; },
      suspend: async () => { ac.state = "suspended"; },
      close: async () => { ac.state = "closed"; },
      createGain: () => ({ gain: { value: 0.2, setValueAtTime() {}, linearRampToValueAtTime() {}, cancelScheduledValues() {} }, connect: (to) => to }),
      createBufferSource: () => {
        const source = { connect: (to) => to, start: () => (source.playing = true), stop: () => (source.playing = false) };
        ac.sources.push(source);
        return source;
      },
    };
    contexts.push(ac);
    return ac;
  };
  let ac = null;
  const audio = createAudio({ context: () => (ac = ac || makeContext()), renew: () => (ac = null), soundOn: () => true, musicOn: () => true });
  return {
    audio,
    contexts,
    hide: (hidden) => { document.hidden = hidden; listeners.visibilitychange(); },
    playing: () => contexts.at(-1).sources.filter((source) => source.playing).length,
    advance: () => (contexts.at(-1).currentTime += 2),
  };
}

test("si alguien pausa el audio desde el celular, no vuelve sola", async () => {
  const { audio, contexts, advance } = world();
  audio.music("principal");
  await settle();
  advance();
  audio.tend();
  contexts[0].state = "suspended";
  for (let i = 0; i < 6; i++) audio.tend();
  await settle();
  assert.equal(contexts[0].state, "suspended");
  assert.equal(contexts.length, 1);
});

test("si el audio dice que suena pero quedó congelado, se arma de nuevo", async () => {
  const { audio, contexts, advance, playing } = world();
  audio.music("principal");
  await settle();
  advance();
  for (let i = 0; i < 4; i++) audio.tend();
  await settle();
  assert.equal(contexts.length, 2);
  assert.equal(playing(), 1);
});

test("si el tema se corta solo, vuelve a empezar", async () => {
  const { audio, contexts, playing } = world();
  audio.music("principal");
  await settle();
  const [source] = contexts[0].sources;
  source.playing = false;
  source.onended?.();
  audio.tend();
  await settle();
  assert.equal(playing(), 1);
});

test("si el tema no se pudo bajar, lo intenta otra vez", async () => {
  const { audio, contexts, playing } = world({ broken: 1 });
  audio.music("principal");
  await settle();
  audio.tend();
  await settle();
  assert.ok(contexts.length);
  assert.equal(playing(), 1);
});

test("salir y volver rápido no deja dos temas a la vez", async () => {
  const { audio, hide, playing } = world();
  audio.music("principal");
  hide(true);
  hide(false);
  await settle();
  assert.equal(playing(), 1);
});
