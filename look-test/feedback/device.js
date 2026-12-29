const BROWSERS = [
  [/EdgA?\/(\d+)/, "Edge"],
  [/OPR\/(\d+)/, "Opera"],
  [/SamsungBrowser\/(\d+)/, "Samsung Internet"],
  [/(?:FxiOS|Firefox)\/(\d+)/, "Firefox"],
  [/(?:CriOS|Chrome)\/(\d+)/, "Chrome"],
  [/Version\/(\d+).*Safari/, "Safari"],
];
const SYSTEMS = [
  [/iPhone|iPod/, "iPhone"],
  [/iPad/, "iPad"],
  [/Android/, "Android"],
  [/CrOS/, "Chromebook"],
  [/Windows/, "Windows"],
  [/Macintosh/, "Mac"],
  [/Linux/, "Linux"],
];

export function describeDevice(agent, touches = 0) {
  const [version, browser] = BROWSERS.map(([mark, name]) => [mark.exec(agent)?.[1], name]).find(([found]) => found) || ["", "otro navegador"];
  const system = SYSTEMS.find(([mark]) => mark.test(agent))?.[1] || "otro sistema";
  return `${system === "Mac" && touches > 1 ? "iPad" : system} · ${browser}${version ? " " + version : ""}`;
}
