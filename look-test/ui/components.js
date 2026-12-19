import { svgI } from "./icons.js";
/**
 * @typedef {{label:string, icon?:string, size?:"regular"|"compact",
 * tone?:"primary"|"secondary"|"danger", disabled?:boolean,
 * onClick?:(event:MouseEvent)=>void}} ButtonProps
 * @typedef {{values:number[],label:string}} Series
 * @param {ButtonProps & {iconOnly?:boolean}} props
 */
export function Button({
  label,
  icon,
  iconOnly = false,
  size = "regular",
  tone = "secondary",
  disabled = false,
  onClick,
}) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "zu-button";
  b.dataset.tone = tone;
  b.dataset.size = size;
  b.disabled = disabled;
  if (icon) b.innerHTML = svgI(icon, size === "compact" ? 20 : 24);
  if (iconOnly) {
    b.setAttribute("aria-label", label);
    b.dataset.tip = label;
  }
  else b.append(label);
  if (onClick) b.addEventListener("click", onClick);
  return b;
}
/** @param {ButtonProps & {icon:string}} props */
export const IconButton = (props) => Button({ ...props, iconOnly: true });
/** @param {{onCancel:()=>void, onConfirm:()=>void}} callbacks */
export function PlacementBar({ onCancel, onConfirm }) {
  const element = document.createElement("div");
  element.className = "zu-placement";
  const summary = document.createElement("span");
  summary.setAttribute("role", "status");
  const cancel = IconButton({ label: "Cancelar", icon: "x", onClick: onCancel });
  const confirm = Button({
    label: "Confirmar",
    icon: "okw",
    iconOnly: true,
    tone: "primary",
    onClick: onConfirm,
  });
  element.append(summary, cancel, confirm);
  /** @param {{label:string,valid?:boolean,remove?:boolean}} selection */
  function update({ label, valid = true, remove = false }) {
    summary.textContent = valid ? label : "Elegí otro lugar";
    confirm.disabled = !valid;
    confirm.dataset.label = remove ? "Quitar" : "Confirmar";
    confirm.dataset.tone = remove ? "danger" : "primary";
    confirm.setAttribute("aria-label", confirm.dataset.label);
  }
  return { element, summary, cancel, confirm, update };
}
function chart(values, label, kind) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 300 80");
  svg.setAttribute("preserveAspectRatio", "none");
  svg.setAttribute("role", "img");
  svg.classList.add("zu-chart");
  const v = values.filter(Number.isFinite);
  svg.setAttribute("aria-label", label + " · " + (v.length ? v.join(", ") : "Sin datos"));
  if (!v.length) {
    svg.innerHTML = '<text x="150" y="44" text-anchor="middle" fill="currentColor">Sin datos</text>';
    return svg;
  }
  const bars = kind === "bars";
  const lo = bars ? Math.min(0, ...v) : Math.min(...v);
  const hi = bars ? Math.max(0, ...v) : Math.max(...v);
  const y = (n) => (hi === lo ? 40 : 74 - ((n - lo) / (hi - lo)) * 66);
  const base = bars ? y(0) : 40;
  const w = 300 / v.length;
  svg.innerHTML =
    '<path stroke="var(--tx3)" stroke-dasharray="3 4" d="M0 ' +
    base +
    'H300"/>' +
    (bars
      ? v
          .map(
            (n, i) =>
              `<rect x="${(i + 0.1) * w}" y="${Math.min(y(n), base)}" width="${0.8 * w}" height="${Math.abs(y(n) - base)}" fill="var(--${n < 0 ? "bad" : "acc"})"/>`,
          )
          .join("")
      : v.length === 1
        ? `<circle cx="150" cy="40" r="3" fill="var(--acc)"/>`
        : `<polyline points="${v.map((n, i) => (i * 300) / (v.length - 1) + "," + y(n)).join(" ")}" fill="none" stroke="var(--acc)" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>`);
  return svg;
}
/** @param {Series} series */
export const Sparkline = ({ values, label }) => chart(values, label, "line");
/** @param {Series} series */
export const BarChart = ({ values, label }) => chart(values, label, "bars");
/** @param {{amount:number,from?:boolean,perUnit?:boolean,per?:string}} props */
export function Price({ amount, from = false, perUnit = false, per = "" }) {
  const el = document.createElement("span");
  el.className = "pr zu-price";
  el.innerHTML = svgI("coin", 15);
  function small(text) {
    const tag = document.createElement("small");
    tag.textContent = text;
    el.append(tag);
  }
  if (from) small("desde");
  el.append(Math.floor(amount).toLocaleString("es-AR"));
  if (perUnit) small("c/u");
  if (per) small(per);
  return el;
}
/**
 * @param {{label:string,items:Array<Omit<ButtonProps,"onClick"|"size"> & {id:string}>,
 * size?:ButtonProps["size"],onSelect?:(id:string,event:MouseEvent)=>void}} props
 */
export function ButtonGroup({ label, items, size = "compact", onSelect }) {
  const group = document.createElement("div");
  group.className = "zu-group";
  group.setAttribute("role", "group");
  group.setAttribute("aria-label", label);
  for (const { id, ...props } of items) {
    const button = Button({ ...props, size, onClick: (event) => onSelect?.(id, event) });
    group.append(button);
  }
  return group;
}

/** @param {{speed:0|1|3,resumeSpeed?:1|3,onChange:(speed:number,resumeSpeed:number)=>void}} props */
export function SpeedControl({ speed, resumeSpeed = 1, onChange }) {
  const root = document.createElement("div");
  root.className = "zu-speed seg";
  root.setAttribute("role", "group");
  root.setAttribute("aria-label", "Velocidad");
  function paint() {
    for (const b of root.children) {
      const value = Number(b.dataset.sp);
      const selected = value === speed;
      b.classList.toggle("on", selected);
      b.setAttribute("aria-pressed", String(selected));
      if (!value) {
        b.innerHTML = svgI(selected ? "resume" : "pause", 22);
        b.setAttribute("aria-label", selected ? "Reanudar a " + resumeSpeed + "×" : "Pausa");
      }
    }
  }
  for (const value of [0, 1, 3]) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.sp = value;
    if (value) {
      button.textContent = value + "×";
      button.setAttribute("aria-label", value === 1 ? "Velocidad normal" : "Velocidad rápida");
    }
    button.onclick = () => {
      if (speed) resumeSpeed = speed;
      speed = !value && !speed ? resumeSpeed : value;
      paint();
      onChange(speed, resumeSpeed);
    };
    root.append(button);
  }
  paint();
  return root;
}
