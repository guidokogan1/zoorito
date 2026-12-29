import test from "node:test";
import assert from "node:assert/strict";
import { createAudio } from "../look-test/audio.js";

const settle = () => new Promise((done) => setTimeout(done, 5));

const param = (value = 1) => ({ value, setValueAtTime() {}, linearRampToValueAtTime() {}, cancelScheduledValues() {}, setTargetAtTime() {} });
const node = (extra) => ({ connect: (to) => to, ...extra });

function world({ broken = 0, sound = true, music = true, unlocked = true } = {}) {
  const heard = { sound, music, unlocked, fetched: [] };
  const contexts = [];
  const listeners = {};
  let failures = broken;
  globalThis.document = { hidden: false, addEventListener: (name, fn) => (listeners[name] = fn) };
  globalThis.fetch = async (file) => heard.fetched.push(file) && (failures-- > 0 ? Promise.reject(new Error("sin red")) : { ok: true, arrayBuffer: async () => new ArrayBuffer(8) });
  const makeContext = () => {
    const ac = {
      state: "running",
      currentTime: 0,
      sources: [],
      sampleRate: 1000,
      decodeAudioData: async () => ({ duration: 100 }),
      createDynamicsCompressor: () => node({ threshold: param(), knee: param(), ratio: param(), attack: param(), release: param() }),
      createBiquadFilter: () => node({ frequency: param() }),
      createOscillator: () => node({ frequency: param(), start() {}, stop() {} }),
      createBuffer: (_, length) => ({ duration: length / 1000, getChannelData: () => new Float32Array(length) }),
      addEventListener() {},
      resume: async () => { if (!ac.locked) ac.state = "running"; },
      suspend: async () => { ac.state = "suspended"; },
      close: async () => { ac.state = "closed"; },
      createGain: () => node({ gain: param(0.2) }),
      createBufferSource: () => {
        const source = { connect: (to) => to, playbackRate: param(), start: () => (source.playing = true), stop: () => (source.playing = false) };
        ac.sources.push(source);
        return source;
      },
    };
    contexts.push(ac);
    return ac;
  };
  let ac = null;
  const audio = createAudio({ context: () => (ac = ac || makeContext()), renew: () => (ac = null), soundOn: () => heard.sound, musicOn: () => heard.music, ready: () => heard.unlocked });
  return {
    heard,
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

test("con todo apagado, o antes del primer toque, no abre el audio ni baja nada", async () => {
  for (const setup of [{ sound: false, music: false }, { unlocked: false }]) {
    const { audio, contexts, heard } = world(setup);
    audio.music("principal");
    audio.play("logro");
    audio.scene({ raining: true, night: true });
    audio.relevel();
    await settle();
    assert.deepEqual(heard.fetched, []);
    assert.ok(contexts.every((ac) => !ac.sources.some((source) => source.playing)));
  }
});

test("dos estrellas en el mismo momento suenan una vez", async () => {
  const { audio, playing } = world({ music: false });
  audio.play("logro");
  audio.play("logro");
  await settle();
  assert.equal(playing(), 1);
});

test("al terminar una vuelta la música descansa con viento y vuelve sola", async () => {
  const { audio, contexts, heard } = world();
  audio.music("principal");
  await settle();
  const [ac] = contexts;
  const [song] = ac.sources;
  ac.currentTime = 100;
  song.playing = false;
  song.onended();
  assert.deepEqual(audio.beds(), ["wind"]);
  ac.currentTime = 111;
  audio.tend();
  await settle();
  assert.deepEqual(audio.beds(), ["wind"]);
  ac.currentTime = 119;
  audio.tend();
  await settle();
  assert.deepEqual(audio.beds(), []);
  assert.equal(heard.fetched.length, 1);
});

test("la lluvia empieza y termina, y se calla con la pestaña oculta", async () => {
  const { audio, hide } = world({ music: false });
  audio.scene({ raining: true });
  assert.deepEqual(audio.beds(), ["rain"]);
  hide(true);
  assert.deepEqual(audio.beds(), []);
  hide(false);
  assert.deepEqual(audio.beds(), ["rain"]);
  audio.scene({});
  assert.deepEqual(audio.beds(), []);
});

test("al cambiar de tema suelta el que ya no suena", async () => {
  const { audio, heard } = world();
  for (const name of ["principal", "alternativo", "principal"]) {
    audio.music(name);
    await settle();
  }
  assert.equal(heard.fetched.length, 3);
});
