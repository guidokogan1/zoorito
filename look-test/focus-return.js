const NAMES = ["id", "data-t", "data-k", "data-design", "data-pentab", "data-pentool", "data-care", "data-qcare", "data-pfix", "data-move", "data-hire", "data-fire", "data-f", "data-aff", "data-mn", "data-mrow", "data-swatch", "data-fence", "data-sp", "aria-label"];

export const signature = (el) => NAMES.filter((name) => name !== "aria-label" || !el.id).flatMap((name) => (el.hasAttribute?.(name) ? [[name, el.getAttribute(name)]] : []));

export function findAgain(root, marks) {
  const strong = marks.filter(([name]) => name !== "aria-label");
  const wanted = strong.length ? strong : marks;
  if (!wanted.length) return null;
  const same = (el) => wanted.every(([name, value]) => el.getAttribute(name) === value);
  return [...root.querySelectorAll("button, [role=button]")].find((el) => same(el) && el.getClientRects().length) || null;
}

export function createFocusReturn({ doc = document, later = (then) => setTimeout(then, 0), covered, next, fallback }) {
  let opener = null;

  const lost = () => {
    const el = doc.activeElement;
    return !el || el === doc.body || !el.isConnected || !el.getClientRects().length;
  };

  const settle = (from, marks) => {
    if (covered()) return;
    const goal = next(from);
    if (goal) return void goal.focus({ preventScroll: true });
    if (lost()) (findAgain(doc, marks) || (opener && findAgain(doc, opener)) || fallback()).focus({ preventScroll: true });
  };

  doc.addEventListener(
    "click",
    (event) => {
      const button = event.detail === 0 && event.target.closest?.("button, [role=button]");
      if (!button) return;
      const marks = signature(button);
      const from = ["tray", "sub", "coach", "sheet", "ctx"].find((id) => button.closest("#" + id)) || "";
      if (from === "tray") opener = marks;
      later(() => settle(from, marks));
    },
    true,
  );
  doc.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    later(() => !covered() && lost() && ((opener && findAgain(doc, opener)) || fallback()).focus({ preventScroll: true }));
  });
}
