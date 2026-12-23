const walker = (burst, rest, speed = 1, extra = {}) => ({ fence: "walk", swim: false, entersPens: false, burst, rest, speed, ...extra });
const jumper = (jumpH, burst, rest, extra = {}) => ({ fence: "jump", jumpH, swim: false, entersPens: false, burst, rest, speed: 1, ...extra });
const climber = (burst, rest, speed = 1, extra = {}) => ({ fence: "climb", swim: false, entersPens: false, burst, rest, speed, ...extra });

export const MOVE = Object.freeze({
  caballo: jumper(2.0, 6, 3),
  burro: walker(4, 3),
  alpaca: walker(4, 3),
  ciervo: jumper(2.6, 5, 3),
  zorro: climber(4, 3),
  real: jumper(2.6, 5, 3),
  lobo: jumper(2.0, 6, 3),
  vaca: walker(3, 4),
  oveja: walker(3, 3),
  cerdo: walker(3, 3),
  cabra: climber(4, 3),
  camello: walker(5, 4, 0.9),
  cebra: jumper(1.7, 6, 3),
  mono: climber(5, 2, 1, { entersPens: true }),
  oso: climber(4, 4, 0.9, { swim: true }),
  jirafa: walker(5, 4, 0.9),
  rinoceronte: walker(3, 4),
  hipopotamo: walker(3, 4, 0.8, { swim: true }),
  leon: jumper(2.2, 6, 3),
  tigre: jumper(2.2, 5, 3, { swim: true }),
  elefante: walker(3, 5, 0.9),
  panda: climber(3, 5, 0.8),
  guepardo: jumper(2.0, 7, 3),
  osopolar: climber(4, 4, 0.9, { swim: true }),
  bisonte: walker(3, 4),
  gacela: jumper(2.4, 6, 3),
  nu: jumper(1.6, 6, 3),
  gorila: climber(3, 5, 0.8),
  carpincho: walker(3, 4, 0.9, { swim: true }),
  tapir: walker(3, 4, 0.8, { swim: true }),
  ciervopantano: jumper(2.4, 5, 3),
  reno: jumper(2.0, 5, 3),
  jaguar: climber(4, 4, 1, { swim: true }),
});

export const CLIMBABLE_MAX_FENCE = 2;
