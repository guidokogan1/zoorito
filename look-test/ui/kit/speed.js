import { svgI } from "../icons.js";

const LABELS = { 1: "Velocidad normal", 3: "Velocidad rápida" };
const NEXT = { 1: 3, 3: 0, 0: 1 };

export function SpeedControl({ speed, resumeSpeed = 1, onChange }) {
  const root = document.createElement("div");
  root.className = "zk-speed";
  root.setAttribute("role", "group");
  root.setAttribute("aria-label", "Velocidad");
  const paint = () => {
    for (const button of root.children) {
      const value = Number(button.dataset.sp);
      const selected = value === speed;
      button.dataset.role = selected ? "reward" : "surface";
      button.setAttribute("aria-pressed", String(selected));
      if (!value) {
        const label = selected ? "Seguir a " + resumeSpeed + "×" : "Pausa";
        button.innerHTML = svgI(selected ? "resume" : "pause", 20);
        button.setAttribute("aria-label", label);
        button.dataset.tip = label;
      }
    }
  };
  for (const value of [0, 1, 3]) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "zu-mat zk-speed-step";
    button.dataset.sp = value;
    if (value) {
      button.textContent = value + "×";
      button.setAttribute("aria-label", LABELS[value]);
    }
    button.addEventListener("click", () => {
      const alone = [...root.children].every((step) => step === button || !step.offsetParent);
      if (alone) {
        speed = NEXT[speed];
        resumeSpeed = 1;
      } else {
        if (speed) resumeSpeed = speed;
        speed = !value && !speed ? resumeSpeed : value;
      }
      paint();
      onChange?.(speed, resumeSpeed);
    });
    root.append(button);
  }
  paint();
  root.show = (value) => {
    speed = value;
    paint();
  };
  return root;
}
