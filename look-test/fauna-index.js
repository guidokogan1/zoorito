import { FAUNA as cats } from "./fauna.js";
import { FAUNA2 } from "./fauna2.js";
import { FAUNA3 } from "./fauna3.js";

export const FAUNA = { ...cats, ...FAUNA2, ...FAUNA3 };
