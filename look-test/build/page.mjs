const STYLE = /<link rel="stylesheet" href="([^"]+)">\n?/g;
const THREE = /"three":"\.\/([^"]+)"/;
const MAIN = /<script type="module">\n([\s\S]*?)<\/script>/;

const only = (found, what) => {
  if (!found) throw new Error(`index.html has no ${what}`);
  return found;
};

export const pageParts = (html) => ({
  styles: [...html.matchAll(STYLE)].map(([, href]) => href),
  three: only(html.match(THREE), "three in its import map")[1],
  script: only(html.match(MAIN), "main script")[1],
});

export const bundledPage = (html, { script, style, three }) => {
  const parts = pageParts(html);
  let first = true;
  return html
    .replace(STYLE, () => {
      const link = first ? `<link rel="stylesheet" href="b/${style}">\n` : "";
      first = false;
      return link;
    })
    .replaceAll(parts.three, `b/${three}`)
    .replace(MAIN, () => `<script type="module" src="b/${script}"></script>`)
    .replace("</head>", () => `<link rel="modulepreload" href="b/${script}">\n</head>`);
};
