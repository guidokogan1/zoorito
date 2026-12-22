export const SOUND_KINDS = ["go", "tap", "danger", "close", "tab", "card", "toggle"];

export const SOUNDS = {
  go: [
    [523, 0.07, "triangle", 0.06, 0],
    [784, 0.1, "triangle", 0.05, 0.05],
  ],
  tap: [[520, 0.06, "triangle", 0.05, 0]],
  danger: [[196, 0.12, "triangle", 0.07, 0]],
  close: [
    [440, 0.05, "sine", 0.05, 0],
    [330, 0.07, "sine", 0.04, 0.04],
  ],
  tab: [[880, 0.035, "sine", 0.035, 0]],
  card: [[392, 0.06, "sine", 0.07, 0]],
  toggle: [[660, 0.05, "square", 0.025, 0]],
};

const ROLE_KIND = { primary: "go", secondary: "tap", neutral: "tap", ghost: "tap", danger: "danger" };

export function soundKindOf(el) {
  if (!el || el.disabled || el.getAttribute?.("aria-disabled") === "true") return null;
  const has = (name) => el.classList?.contains(name);
  if (has("x") || has("dx") || el.dataset?.close !== undefined) return "close";
  if (el.getAttribute?.("role") === "tab" || has("zk-tab")) return "tab";
  if (el.getAttribute?.("role") === "switch") return "toggle";
  if (has("zk-card") || has("zk-node-button")) return "card";
  const role = el.dataset?.role || el.dataset?.tone;
  return ROLE_KIND[role] || "tap";
}
