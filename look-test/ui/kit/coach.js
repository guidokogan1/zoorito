import { esc, pick } from "./html.js";
import { Button } from "./button.js";

export function Coach({ step, total, text, point = "down", skip = true }) {
  if (!text) throw Error("Coach necesita un texto");
  return (
    '<div class="zk-coach" role="status" data-point="' +
    pick(point, ["down", "up", "none"], "down") +
    '">' +
    (step && total ? '<span class="zk-coach-step zu-num">' + esc(step) + "/" + esc(total) + "</span>" : "") +
    '<p class="zk-coach-text">' +
    esc(text) +
    "</p>" +
    (skip ? Button({ label: "Saltar guía", role: "ghost", size: "s", data: { coach: "skip" } }) : "") +
    "</div>"
  );
}
