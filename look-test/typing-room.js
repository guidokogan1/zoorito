const TEXT = 'input:not([type="checkbox"]):not([type="range"]):not([type="radio"]):not([type="button"]), textarea';
const RELEASE_MS = 160;

export function keepTypingVisible(modal, { viewport = window.visualViewport, page = document } = {}) {
  if (!viewport) return;
  let release = 0;
  const typing = () => !!page.activeElement?.matches?.(TEXT) && modal.contains(page.activeElement);
  const fit = () => {
    modal.dataset.typing = "";
    modal.style.setProperty("--typing-top", viewport.offsetTop + "px");
    modal.style.setProperty("--typing-height", viewport.height + "px");
  };
  const settle = () => {
    if (typing() || !("typing" in modal.dataset)) return;
    delete modal.dataset.typing;
    page.defaultView?.scrollTo(0, 0);
  };
  const sync = () => {
    clearTimeout(release);
    if (typing()) fit();
    else release = setTimeout(settle, RELEASE_MS);
  };
  for (const type of ["resize", "scroll"]) viewport.addEventListener(type, sync);
  for (const type of ["focusin", "focusout"]) modal.addEventListener(type, sync);
}
