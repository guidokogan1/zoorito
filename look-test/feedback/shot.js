const LARGEST = 60000;
const WIDTHS = [640, 520, 400, 300];
const QUALITIES = [0.8, 0.65, 0.5];

const bytesIn = (url) => Math.floor((url.length - url.indexOf(",") - 1) * 0.75);

export function smallShot(canvas, { largest = LARGEST, page = document } = {}) {
  const small = page.createElement("canvas");
  for (const most of WIDTHS) {
    const scale = Math.min(1, most / Math.max(canvas.width, canvas.height));
    small.width = Math.max(1, Math.round(canvas.width * scale));
    small.height = Math.max(1, Math.round(canvas.height * scale));
    const ink = small.getContext("2d");
    ink.imageSmoothingQuality = "high";
    ink.drawImage(canvas, 0, 0, small.width, small.height);
    for (const quality of QUALITIES) {
      const url = small.toDataURL("image/jpeg", quality);
      if (bytesIn(url) <= largest) return url;
    }
  }
  return "";
}
