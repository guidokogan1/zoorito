const MARK = "zoorito";

export function createBackButton({ history, listen, closeTop, leaveLevel }) {
  let guarding = history.state === MARK;
  const guard = () => {
    if (guarding) return;
    guarding = true;
    history.pushState(MARK, "");
  };
  listen("pointerup", guard);
  listen("popstate", () => {
    if (!guarding) return;
    guarding = false;
    if (closeTop() || leaveLevel()) guard();
  });
}
