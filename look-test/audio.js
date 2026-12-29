import { bedsFor, BEDS, createAmbience } from "./ambience.js";
import { restSeconds } from "./sound-plan.js";

export const SAMPLES = {
  moneda: { file: "m/sfx/moneda.mp3", volume: 0.12, gap: 0.25 },
  porton: { file: "m/sfx/porton.mp3", volume: 0.19, parts: [{ from: 0.06, length: 0.65 }, { from: 2.5, length: 0.32, at: 0.75 }] },
  pasto: { file: "m/sfx/pasto.mp3", volume: 0.3, takes: [0.74, 1.24, 2.02], length: 0.4, gap: 0.6 },
  logro: { file: "m/sfx/logro.mp3", volume: 0.11, gap: 0.25, ducks: true },
  aplausos: { file: "m/sfx/aplausos.mp3", volume: 0.26, ducks: true },
};

export const TRACKS = {
  principal: { file: "m/musica/tema-principal.mp3", volume: 0.22 },
  alternativo: { file: "m/musica/tema-alternativo.mp3", volume: 0.2 },
};

const FADE = 1.2;
const TAIL = 3;
const FROZEN_CHECKS = 3;
const DETUNE = 0.04;
const DUCKED = 0.5;
const DAY_TONE = 20000;
const NIGHT_TONE = 2200;
const LIMIT = { threshold: -12, knee: 0, ratio: 8, attack: 0.003, release: 0.2 };
const MAKEUP = 10 ** ((LIMIT.threshold * (1 - 1 / LIMIT.ratio) * 0.6) / 20);
const GLIDE = 0.08;
const loudness = (level) => level * level;

export function createAudio({ context, renew = () => {}, soundOn, musicOn, levels = () => ({ effects: 1, music: 1 }), ready = () => true }) {
  const buses = new WeakMap();
  let scene = {};
  const mixers = new WeakMap();
  const mixerOf = (ac) => {
    if (mixers.has(ac)) return mixers.get(ac);
    const limiter = ac.createDynamicsCompressor();
    for (const [name, value] of Object.entries(LIMIT)) limiter[name].value = value;
    const even = ac.createGain();
    even.gain.value = MAKEUP;
    const duck = ac.createGain();
    const shade = ac.createBiquadFilter();
    shade.type = "lowpass";
    shade.frequency.value = scene.night ? NIGHT_TONE : DAY_TONE;
    duck.connect(shade).connect(limiter).connect(even).connect(ac.destination);
    mixers.set(ac, { effects: limiter, music: duck, shade });
    return mixers.get(ac);
  };
  const busOf = (name) => {
    const ac = context();
    if (!buses.has(ac)) buses.set(ac, {});
    const made = buses.get(ac);
    if (!made[name]) {
      made[name] = ac.createGain();
      made[name].gain.setValueAtTime(loudness(levels()[name]), ac.currentTime);
      made[name].connect(mixerOf(ac)[name]);
    }
    return made[name];
  };
  const relevel = () => {
    if (!ready()) return;
    const ac = context();
    for (const [name, bus] of Object.entries(buses.get(ac) || {})) {
      bus.gain.cancelScheduledValues(ac.currentTime);
      bus.gain.setValueAtTime(bus.gain.value, ac.currentTime);
      bus.gain.linearRampToValueAtTime(loudness(levels()[name]), ac.currentTime + GLIDE);
    }
  };
  const duck = () => {
    if (!ready()) return;
    const ac = context();
    const { gain } = mixerOf(ac).music;
    const now = ac.currentTime;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(gain.value, now);
    gain.linearRampToValueAtTime(DUCKED, now + 0.08);
    gain.setValueAtTime(DUCKED, now + 1);
    gain.linearRampToValueAtTime(1, now + 1.6);
  };
  const ambience = createAmbience({ context, output: busOf });
  const buffers = new Map();
  const lastPlayed = new Map();
  let wanted = null;
  let current = null;
  let rest = null;

  const beds = () => {
    if (!ready()) return;
    const ending = current && current.endsAt - context().currentTime < TAIL + 1;
    const audible = { effects: soundOn(), music: musicOn() };
    ambience.set(document.hidden ? [] : bedsFor({ ...scene, resting: !!rest || !!ending }).filter((name) => audible[BEDS[name].bus]));
  };

  const load = (file) => {
    if (!buffers.has(file))
      buffers.set(
        file,
        fetch(file)
          .then((response) => (response.ok ? response.arrayBuffer() : Promise.reject(response.status)))
          .then((bytes) => context().decodeAudioData(bytes))
          .catch(() => {
            buffers.delete(file);
            return null;
          }),
      );
    return buffers.get(file);
  };

  const play = async (name, share = 1) => {
    const sample = SAMPLES[name];
    if (!sample || !soundOn() || !ready()) return;
    const now = performance.now() / 1000;
    if (sample.gap && now - (lastPlayed.get(name) || -1e9) < sample.gap) return;
    lastPlayed.set(name, now);
    const buffer = await load(sample.file);
    if (!buffer) return;
    const ac = context();
    if (ac.state !== "running") await ac.resume().catch(() => {});
    const volume = sample.volume * share;
    const take = sample.takes && { from: sample.takes[Math.floor(Math.random() * sample.takes.length)], length: sample.length };
    const rate = 1 + (Math.random() * 2 - 1) * DETUNE;
    for (const { from = 0, length, at = 0 } of sample.parts || [take || {}]) {
      const source = ac.createBufferSource();
      const gain = ac.createGain();
      const start = ac.currentTime + at;
      source.buffer = buffer;
      source.playbackRate.value = rate;
      gain.gain.setValueAtTime(length ? 0.0001 : volume, start);
      if (length) {
        gain.gain.linearRampToValueAtTime(volume, start + 0.012);
        gain.gain.setValueAtTime(volume, start + length * 0.6);
        gain.gain.linearRampToValueAtTime(0.0001, start + length);
      }
      source.connect(gain).connect(busOf("effects"));
      source.start(start, from);
      if (length) source.stop(start + length + 0.05);
    }
    if (sample.ducks) duck();
  };

  const sing = async (file, { volume, rate = 1 }) => {
    if (!soundOn() || !ready() || document.hidden) return 0;
    const buffer = await load(file);
    if (!buffer || !soundOn()) return 0;
    const ac = wake();
    const source = ac.createBufferSource();
    const gain = ac.createGain();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    gain.gain.setValueAtTime(0.0001, ac.currentTime);
    gain.gain.linearRampToValueAtTime(volume, ac.currentTime + 0.12);
    source.connect(gain).connect(busOf("effects"));
    source.start();
    return buffer.duration / rate;
  };

  const fadeOut = (playing) => {
    if (!playing) return;
    const ac = context();
    playing.gain.gain.cancelScheduledValues(ac.currentTime);
    playing.gain.gain.setValueAtTime(playing.gain.gain.value, ac.currentTime);
    playing.gain.gain.linearRampToValueAtTime(0.0001, ac.currentTime + FADE);
    playing.source.stop(ac.currentTime + FADE + 0.05);
  };

  let request = 0;
  let starting = null;
  let clock = -1;
  let stalled = 0;

  const wake = () => {
    const ac = context();
    if (ac.state !== "running") ac.resume()?.catch(() => {});
    return ac;
  };

  const sync = async () => {
    if (!ready()) return;
    const name = musicOn() && !document.hidden ? wanted : null;
    if (name && (current?.name ?? starting ?? rest?.name) === name) return beds();
    const mine = ++request;
    fadeOut(current);
    current = null;
    rest = null;
    starting = name;
    beds();
    if (!name) return;
    const track = TRACKS[name];
    const buffer = await load(track.file);
    if (mine !== request) return;
    starting = null;
    if (!buffer) return;
    for (const other of Object.values(TRACKS)) if (other !== track) buffers.delete(other.file);
    const ac = wake();
    const source = ac.createBufferSource();
    const gain = ac.createGain();
    source.buffer = buffer;
    const endsAt = ac.currentTime + buffer.duration;
    gain.gain.setValueAtTime(0.0001, ac.currentTime);
    gain.gain.linearRampToValueAtTime(track.volume, ac.currentTime + FADE);
    gain.gain.setValueAtTime(track.volume, endsAt - TAIL);
    gain.gain.linearRampToValueAtTime(0.0001, endsAt);
    source.connect(gain).connect(busOf("music"));
    source.onended = () => {
      if (current?.source !== source) return;
      current = null;
      if (ac.currentTime > endsAt - 0.5) rest = { name, until: ac.currentTime + restSeconds() };
      beds();
    };
    source.start();
    current = { name, source, gain, endsAt };
    beds();
  };

  const restart = () => {
    const old = context();
    current = null;
    rest = null;
    ambience.forget();
    clock = -1;
    stalled = 0;
    renew();
    old.close()?.catch(() => {});
    sync();
  };

  const tend = () => {
    if (!soundOn() && !musicOn()) {
      const ac = context();
      if (ac.state === "running") ac.suspend().catch(() => {});
      return;
    }
    beds();
    if (!wanted || !musicOn() || document.hidden) return;
    if (!current && !rest) return void sync();
    const ac = context();
    stalled = ac.state === "running" && ac.currentTime === clock ? stalled + 1 : 0;
    clock = ac.currentTime;
    if (stalled >= FROZEN_CHECKS) return restart();
    if (rest && ac.currentTime >= rest.until) {
      rest = null;
      sync();
    }
  };

  document.addEventListener("visibilitychange", sync);

  return {
    play,
    sing,
    music(name) {
      wanted = name;
      sync();
    },
    scene(next) {
      const nightfall = !!next.night !== !!scene.night;
      const same = !nightfall && !!next.raining === !!scene.raining && !!next.snowy === !!scene.snowy;
      if (same) return;
      scene = next;
      if (!ready()) return;
      beds();
      if (nightfall) mixerOf(context()).shade.frequency.setTargetAtTime(next.night ? NIGHT_TONE : DAY_TONE, context().currentTime, 1.2);
    },
    beds: () => ambience.playing(),
    playing: () => wanted,
    duck,
    refresh: sync,
    effectsBus: () => busOf("effects"),
    musicBus: () => busOf("music"),
    relevel,
    tend,
    preload() {
      if (!soundOn()) return;
      for (const sample of Object.values(SAMPLES)) load(sample.file);
    },
  };
}
