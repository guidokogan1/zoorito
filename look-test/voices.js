export const VOICES = {
  oveja: { files: ["m/voces/oveja.mp3"], volume: 0.11 },
  camello: { files: ["m/voces/camello.mp3"], volume: 0.14 },
  pinguino: { files: ["m/voces/pinguino.mp3"], volume: 0.12 },
  gorila: { files: ["m/voces/gorila.mp3"], volume: 0.09 },
  oso: { files: ["m/voces/oso-1.mp3", "m/voces/oso-2.mp3"], volume: 0.095 },
  osopolar: { files: ["m/voces/oso-2.mp3", "m/voces/oso-1.mp3"], volume: 0.095, rate: 0.9 },
  pavoreal: { files: ["m/voces/pavoreal-1.mp3"], volume: 0.08 },
};

const SAME_SPECIES_S = 4;
const SPREAD = 0.06;
const BABY_RATE = 1.3;
const ALONE = { least: 50, most: 110 };

const CLOSE_ZOOM = 14;
const LEAST = 0.12;

export function nearness(distance, zoom) {
  const inView = Math.min(1, Math.max(0, 1.4 - distance / Math.max(1, zoom)));
  return Math.max(LEAST, inView * Math.min(1, Math.sqrt(CLOSE_ZOOM / Math.max(1, zoom))));
}

export function createVoices({ sing, now = () => performance.now() / 1000, random = Math.random }) {
  const last = new Map();
  const pause = () => ALONE.least + random() * (ALONE.most - ALONE.least);
  let quietUntil = -Infinity;
  let nextAlone = now() + pause();

  const call = (species, baby = false, near = 1) => {
    const voice = VOICES[species];
    const at = now();
    if (!voice || at < quietUntil || at - (last.get(species) ?? -Infinity) < SAME_SPECIES_S) return false;
    const rate = (voice.rate || 1) * (baby ? BABY_RATE : 1) * (1 + (random() * 2 - 1) * SPREAD);
    const file = voice.files[Math.floor(random() * voice.files.length)];
    last.set(species, at);
    quietUntil = at + 2;
    nextAlone = at + pause();
    sing(file, { volume: voice.volume * near, rate }).then((seconds) => (quietUntil = now() + (seconds || 0)));
    return true;
  };

  return {
    call,
    alone(animals, near = () => 1) {
      if (now() < nextAlone) return;
      nextAlone = now() + pause();
      const able = animals.filter(({ sp }) => VOICES[sp]);
      if (!able.length) return;
      const animal = able[Math.floor(random() * able.length)];
      call(animal.sp, animal.baby, near(animal));
    },
  };
}
