export const artOf = (level, teller) =>
  level
    ? [
        ...new Set([
          ...(teller ? ["cast/" + teller + ".webp"] : []),
          ...[...(level.scene || []), ...(level.cast || []), ...(level.tools || []).filter((tool) => tool.startsWith("a:")).map((tool) => tool.slice(2))].map((name) => "sprites/" + name + ".webp"),
        ]),
      ]
    : [];

const kept = new Map();

export function bringArt(urls, page = globalThis) {
  if (page.navigator.connection?.saveData) return;
  for (const url of urls) {
    if (kept.has(url)) continue;
    const image = new page.Image();
    kept.set(url, image);
    image.onerror = () => kept.delete(url);
    image.src = url;
  }
}

export function hideLostImages(page = globalThis) {
  const mark = (lost) => ({ target }) => target.tagName === "IMG" && target.toggleAttribute("data-lost", lost);
  page.document.addEventListener("error", mark(true), true);
  page.document.addEventListener("load", mark(false), true);
  page.addEventListener("online", () => {
    for (const image of page.document.querySelectorAll("img[data-lost]")) image.src = image.src;
  });
}
