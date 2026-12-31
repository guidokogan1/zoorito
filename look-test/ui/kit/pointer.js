import { svgI } from "../icons.js";

export const HAND_SIZE = 52;

export function createPointer(host) {
  const hand = document.createElement("div");
  hand.className = "zk-hand";
  hand.hidden = true;
  hand.setAttribute("aria-hidden", "true");
  hand.innerHTML = '<span class="zk-hand-art">' + svgI("mano", HAND_SIZE) + "</span>";
  host.append(hand);
  return {
    at(x, y, gesture = "tap", from = "below") {
      hand.hidden = false;
      if (hand.dataset.gesture !== gesture) hand.dataset.gesture = gesture;
      hand.style.transform = "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0)" + (from === "side" ? " rotate(-90deg) scale(0.8)" : "");
    },
    hide() {
      hand.hidden = true;
    },
  };
}
