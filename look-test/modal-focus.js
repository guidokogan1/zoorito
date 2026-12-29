export function createModalFocus({ modal, box, doc = document, stays = [] }) {
  let before = null;
  let quieted = [];

  return {
    enter() {
      if (!before) {
        before = doc.activeElement || doc.body;
        quieted = [...doc.body.children].filter((node) => node !== modal && !node.contains(modal) && !stays.includes(node.id) && !node.inert);
        quieted.forEach((node) => (node.inert = true));
      }
      box.tabIndex = -1;
      box.focus({ preventScroll: true });
    },
    leave() {
      if (!before) return;
      quieted.forEach((node) => (node.inert = false));
      const back = before;
      before = null;
      quieted = [];
      if (back.isConnected && back !== doc.body) back.focus({ preventScroll: true });
    },
  };
}
