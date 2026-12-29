import { svgI } from "../icons.js";
import { IconButton, Panel, Stars } from "../kit/index.js";

export function TopBar() {
  const menu =
    '<span class="zk-top-menu">' +
    IconButton({ kind: "more", label: "Menú", id: "masB" }) +
    "</span>";
  const level = Panel({
    label: "Nivel 1",
    tabId: "qtab",
    id: "goal",
    className: "zk-top-level",
    ariaLabel: "Ver metas del nivel",
    tip: "Metas del nivel",
    body:
      '<span class="zk-top-level-body"><span class="zk-top-name zu-1line" id="qh"></span><span class="zk-top-stars" id="qs">' +
      Stars({ count: 0, size: "s" }) +
      "</span></span>" +
      '<span class="zk-top-cta"><span class="zk-top-cta-text">Metas</span>' + svgI("caret", 14) + "</span>",
  });
  const money = Panel({
    label: "Dinero",
    id: "zooB",
    className: "zk-top-stat zk-top-money",
    ariaLabel: "Dinero del zoo",
    tip: "Dinero",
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
  const beauty = Panel({
    label: "Belleza",
    id: "belB",
    className: "zk-top-stat zk-top-beauty",
    ariaLabel: "Belleza del zoo",
    tip: "Belleza",
    body:
      '<span class="zk-top-badge" data-tone="beauty">' +
      svgI("flor", 22) +
      '</span><span class="zk-top-figure"><b class="zu-num" id="bel"></b><small class="zu-1line" id="belSub">belleza</small></span>',
  });
  const time = Panel({
    label: "Día 1",
    tabId: "day",
    as: "div",
    className: "zk-top-time",
    body: '<span class="zk-top-sky" id="skyIco" data-tip="Mañana"></span><span class="zk-top-clock zu-num" id="clk"></span><div id="speedSeg"></div>',
  });
  return '<header class="zk-top" id="hudTop">' + menu + level + time + '<div class="zk-top-stats">' + money + beauty + happy + "</div></header>";
}

export const FACE_FOR = { none: "seria", good: "feliz", ok: "seria", bad: "triste" };

export function moodFor(happy, total) {
  if (!total) return "none";
  const ratio = happy / total;
  return ratio >= 0.8 ? "good" : ratio >= 0.5 ? "ok" : "bad";
}
