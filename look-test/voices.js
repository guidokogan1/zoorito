export const VOICES = {
  oso: { files: ["m/voces/oso-1.mp3", "m/voces/oso-2.mp3"], volume: 0.3 },
  osopolar: { files: ["m/voces/oso-2.mp3", "m/voces/oso-1.mp3"], volume: 0.3, rate: 0.9 },
  pavoreal: { files: ["m/voces/pavoreal-1.mp3"], volume: 0.2 },
};

const SAME_SPECIES_S = 4;
const SPREAD = 0.06;
const BABY_RATE = 1.3;
const ALONE = { least: 50, most: 110 };

export function createVoices({ sing, now = () => performance.now() / 1000, random = Math.random }) {
  const last = new Map();
  const pause = () => ALONE.least + random() * (ALONE.most - ALONE.least);
  let quietUntil = -Infinity;
  let nextAlone = now() + pause();

  const call = (species, baby = false) => {
    const voice = VOICES[species];
    const at = now();
    if (!voice || at < quietUntil || at - (last.get(species) ?? -Infinity) < SAME_SPECIES_S) return false;
    const rate = (voice.rate || 1) * (baby ? BABY_RATE : 1) * (1 + (random() * 2 - 1) * SPREAD);
    const file = voice.files[Math.floor(random() * voice.files.length)];
    last.set(species, at);
    quietUntil = at + 2;
    nextAlone = at + pause();
    sing(file, { volume: voice.volume, rate }).then((seconds) => (quietUntil = now() + (seconds || 0)));
    return true;
  };

  return {
    call,
    alone(animals) {
      if (now() < nextAlone) return;
      nextAlone = now() + pause();
      const able = animals.filter(({ sp }) => VOICES[sp]);
      if (!able.length) return;
      const { sp, baby } = able[Math.floor(random() * able.length)];
      call(sp, baby);
    },
  };
}
