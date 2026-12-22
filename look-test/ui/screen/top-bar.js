import { svgI } from "../icons.js";
import { IconButton, Panel, Progress, Stars } from "../kit/index.js";

export function TopBar() {
  const menu =
    '<span class="zk-top-menu">' +
    IconButton({ kind: "more", label: "Menú", id: "masB" }) +
    '<span class="zk-badge zu-num" id="bellN" hidden></span></span>';
  const level = Panel({
    label: "Nivel 1",
    tabId: "qtab",
    id: "goal",
    className: "zk-top-level",
    ariaLabel: "Ver metas del nivel",
    tip: "Metas del nivel",
    body:
      '<span class="zk-top-level-body"><span class="zk-top-level-head"><span class="zk-top-name zu-1line" id="qh"></span><span id="qs">' +
      Stars({ count: 0, size: "s" }) +
      '</span></span><span class="zk-top-goal" id="qt"></span>' +
      Progress({ id: "qp", value: 0, max: 100, label: "Avance de la meta" }) +
      "</span>",
  });
  const money = Panel({
    label: "Plata",
    id: "zooB",
    className: "zk-top-stat zk-top-money",
    ariaLabel: "Plata del zoo",
    tip: "Plata",
    body:
      '<span class="zk-top-badge" data-tone="reward">' +
      svgI("coin", 22) +
      '</span><span class="zk-top-figure"><b class="zu-num" id="money"></b><small class="zu-1line" id="inc"></small></span>',
  });
  const happy = Panel({
    label: "Felicidad",
    id: "hapB",
    className: "zk-top-stat zk-top-happy",
    ariaLabel: "Animales felices",
    tip: "Felicidad",
    body:
      '<span class="zk-top-badge" data-tone="none" id="hapFace">' +
      svgI("feliz", 22) +
      '</span><span class="zk-top-figure"><b class="zu-num zu-1line" id="hap"></b><b class="zu-num" id="hapShort"></b><small class="zu-1line" id="hapSub">felices</small></span>',
  });
  const time = Panel({
    label: "Día 1",
    tabId: "day",
    as: "div",
    className: "zk-top-time",
    body: '<span class="zk-top-sky" id="skyIco" data-tip="Mañana"></span><span class="zk-top-clock zu-num" id="clk"></span><div id="speedSeg"></div>',
  });
  return '<header class="zk-top" id="hudTop">' + menu + level + time + '<div class="zk-top-stats">' + money + happy + "</div></header>";
}

export function moodFor(happy, total) {
  if (!total) return "none";
  const ratio = happy / total;
  return ratio >= 0.8 ? "good" : ratio >= 0.5 ? "ok" : "bad";
}
