export const SAMPLES = {
  moneda: { file: "m/sfx/moneda.mp3", volume: 0.35 },
  porton: { file: "m/sfx/porton.mp3", volume: 0.55 },
  pasto: { file: "m/sfx/pasto.mp3", volume: 0.6, length: 0.7, gap: 0.6 },
  logro: { file: "m/sfx/logro.mp3", volume: 0.3 },
  aplausos: { file: "m/sfx/aplausos.mp3", volume: 0.5 },
};

export const TRACKS = {
  principal: { file: "m/musica/tema-principal.mp3", volume: 0.22 },
  alternativo: { file: "m/musica/tema-alternativo.mp3", volume: 0.2 },
};

const FADE = 1.2;

export function createAudio({ context, soundOn, musicOn }) {
  const buffers = new Map();
  const lastPlayed = new Map();
  let wanted = null;
  let current = null;

  const load = (file) => {
    if (!buffers.has(file))
      buffers.set(
        file,
        fetch(file)
          .then((response) => (response.ok ? response.arrayBuffer() : Promise.reject(response.status)))
          .then((bytes) => context().decodeAudioData(bytes))
          .catch(() => null),
      );
    return buffers.get(file);
  };

  const play = async (name) => {
    const sample = SAMPLES[name];
    if (!sample || !soundOn()) return;
    const now = performance.now() / 1000;
    if (sample.gap && now - (lastPlayed.get(name) || -1e9) < sample.gap) return;
    lastPlayed.set(name, now);
    const buffer = await load(sample.file);
    if (!buffer) return;
    const ac = context();
    if (ac.state !== "running") await ac.resume().catch(() => {});
    const source = ac.createBufferSource();
    const gain = ac.createGain();
    source.buffer = buffer;
    gain.gain.setValueAtTime(sample.volume, ac.currentTime);
    if (sample.length) {
      gain.gain.setValueAtTime(sample.volume, ac.currentTime + sample.length * 0.6);
      gain.gain.linearRampToValueAtTime(0.0001, ac.currentTime + sample.length);
    }
    source.connect(gain).connect(ac.destination);
    source.start();
    if (sample.length) source.stop(ac.currentTime + sample.length + 0.05);
  };

  const fadeOut = (playing) => {
    if (!playing) return;
    const ac = context();
    playing.gain.gain.cancelScheduledValues(ac.currentTime);
    playing.gain.gain.setValueAtTime(playing.gain.gain.value, ac.currentTime);
    playing.gain.gain.linearRampToValueAtTime(0.0001, ac.currentTime + FADE);
    playing.source.stop(ac.currentTime + FADE + 0.05);
  };

  let starting = null;

  const sync = async () => {
    const name = musicOn() && !document.hidden ? wanted : null;
    if ((current?.name ?? starting) === name && (current || starting)) return;
    fadeOut(current);
    current = null;
    starting = name;
    if (!name) return;
    const track = TRACKS[name];
    const buffer = await load(track.file);
    const ac = context();
    if (ac.state === "suspended") await ac.resume().catch(() => {});
    if (starting !== name) return;
    starting = null;
    if (!buffer || !musicOn()) return;
    const source = ac.createBufferSource();
    const gain = ac.createGain();
    source.buffer = buffer;
    source.loop = true;
    gain.gain.setValueAtTime(0.0001, ac.currentTime);
    gain.gain.linearRampToValueAtTime(track.volume, ac.currentTime + FADE);
    source.connect(gain).connect(ac.destination);
    source.start();
    current = { name, source, gain };
  };

  document.addEventListener("visibilitychange", sync);

  return {
    play,
    music(name) {
      wanted = name;
      sync();
    },
    refresh: sync,
    preload() {
      for (const sample of Object.values(SAMPLES)) load(sample.file);
    },
  };
}
