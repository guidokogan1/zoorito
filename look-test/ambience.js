const FADE = 1.6;
const NOISE_SECONDS = 6;
const JOIN_SECONDS = 0.5;

export const BEDS = {
  rain: { volume: 0.026, bus: "effects" },
  crickets: { volume: 0.022, bus: "effects" },
  wind: { volume: 0.085, bus: "music" },
};

export function bedsFor({ raining = false, night = false, snowy = false, resting = false } = {}) {
  const beds = [];
  if (raining) beds.push("rain");
  if (night && !raining && !snowy) beds.push("crickets");
  if (resting) beds.push("wind");
  return beds;
}

export function seamlessNoise(rate, random = Math.random) {
  const length = Math.round(rate * NOISE_SECONDS);
  const join = Math.round(rate * JOIN_SECONDS);
  const raw = Float32Array.from({ length: length + join }, () => random() * 2 - 1);
  const loop = raw.slice(0, length);
  for (let i = 0; i < join; i++) {
    const share = i / join;
    loop[i] = raw[i] * Math.sqrt(share) + raw[length + i] * Math.sqrt(1 - share);
  }
  return loop;
}

export function cricketLoop(rate, { seconds, pitch, chirps }) {
  const loop = new Float32Array(Math.round(rate * seconds));
  for (const start of chirps)
    for (let pulse = 0; pulse < 3; pulse++) {
      const from = Math.round((start + pulse * 0.045) * rate);
      const size = Math.round(0.032 * rate);
      for (let i = 0; i < size && from + i < loop.length; i++)
        loop[from + i] += Math.sin((2 * Math.PI * pitch * i) / rate) * Math.sin((Math.PI * i) / size) ** 2;
    }
  return loop;
}

const CRICKETS = [
  { seconds: 3.7, pitch: 4150, chirps: [0.2, 0.75, 1.9], side: -0.5 },
  { seconds: 5.3, pitch: 3720, chirps: [0.6, 2.4, 3.05, 4.4], side: 0.45 },
];

const looped = (ac, samples) => {
  const buffer = ac.createBuffer(1, samples.length, ac.sampleRate);
  buffer.getChannelData(0).set(samples);
  const source = ac.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  return source;
};

const filter = (ac, type, frequency) => {
  const node = ac.createBiquadFilter();
  node.type = type;
  node.frequency.value = frequency;
  return node;
};

const MAKERS = {
  rain(ac, out) {
    const source = looped(ac, seamlessNoise(ac.sampleRate));
    source.connect(filter(ac, "highpass", 500)).connect(filter(ac, "lowpass", 5200)).connect(out);
    return [source];
  },
  wind(ac, out) {
    const source = looped(ac, seamlessNoise(ac.sampleRate));
    const gust = ac.createGain();
    const sway = ac.createOscillator();
    const depth = ac.createGain();
    gust.gain.value = 0.7;
    sway.frequency.value = 0.13;
    depth.gain.value = 0.3;
    sway.connect(depth).connect(gust.gain);
    source.connect(filter(ac, "highpass", 260)).connect(filter(ac, "lowpass", 950)).connect(gust).connect(out);
    return [source, sway];
  },
  crickets(ac, out) {
    return CRICKETS.map((one) => {
      const source = looped(ac, cricketLoop(ac.sampleRate, one));
      const pan = ac.createStereoPanner?.();
      if (pan) {
        pan.pan.value = one.side;
        source.connect(pan).connect(out);
      } else source.connect(out);
      return source;
    });
  },
};

export function createAmbience({ context, output }) {
  const playing = new Map();

  const start = (name) => {
    const ac = context();
    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.0001, ac.currentTime);
    gain.gain.linearRampToValueAtTime(BEDS[name].volume, ac.currentTime + FADE);
    gain.connect(output(BEDS[name].bus));
    const sources = MAKERS[name](ac, gain);
    for (const source of sources) source.start();
    playing.set(name, { gain, sources });
  };

  const stop = (name) => {
    const { gain, sources } = playing.get(name);
    const now = context().currentTime;
    playing.delete(name);
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(gain.gain.value, now);
    gain.gain.linearRampToValueAtTime(0.0001, now + FADE);
    for (const source of sources) source.stop(now + FADE + 0.05);
  };

  return {
    set(wanted) {
      for (const name of [...playing.keys()]) if (!wanted.includes(name)) stop(name);
      for (const name of wanted) if (!playing.has(name)) start(name);
    },
    forget: () => playing.clear(),
    playing: () => [...playing.keys()],
  };
}
