const times = (count, words) => (count > 1 ? `${words}, ${count} veces` : words);
const some = ({ n, w }) => (n > 1 ? `${n} × ${w}` : w);

const LINES = {
  level: { tone: "place", say: ({ w }) => `Entró a ${w}` },
  tool: { tone: "tap", say: ({ w }) => `Eligió ${w}` },
  put: { tone: "good", say: (step) => `Puso ${some(step)}` },
  take: { tone: "tap", say: (step) => `Quitó ${some(step)}` },
  move: { tone: "tap", say: (step) => `Movió ${some(step)}` },
  resize: { tone: "tap", say: ({ w }) => `Cambió el tamaño: ${w}` },
  paint: { tone: "good", say: ({ n, w }) => `Pintó ${n > 1 ? n + " casillas" : "una casilla"} de ${w}` },
  refused: { tone: "bad", say: ({ w }) => (w ? `Quiso usar ${w}` : "El juego le dijo que no") },
  open: { tone: "tap", say: ({ w }) => `Abrió ${w}` },
  hint: { tone: "note", say: ({ w }) => `Vio la ayuda: ${w}` },
  goal: { tone: "star", say: ({ w }) => `Cumplió la meta: ${w}` },
  won: { tone: "star", say: () => "Ganó el nivel" },
  lost: { tone: "bad", say: () => "Perdió el nivel" },
  said: { tone: "note", say: ({ w }) => `Aviso: ${w}` },
  error: { tone: "bad", say: ({ w }) => `Error del juego: ${w}` },
  undo: { tone: "tap", say: ({ n }) => times(n, "Deshizo") },
  speed: { tone: "tap", say: ({ w }) => `Velocidad: ${w}` },
};

const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

export function timelineOf(steps) {
  const start = steps[0]?.t ?? 0;
  return steps.map((step) => {
    const { tone, say } = LINES[step.k];
    const where = step.cell ? ` en ${step.cell[0] + 1},${step.cell[1] + 1}` : "";
    return { time: clock(Math.max(0, step.t - start)), tone, text: say(step) + where + (step.k === "refused" && step.n > 1 ? `, ${step.n} veces` : "") + (step.q ? ` · «${step.q}»` : "") };
  });
}
