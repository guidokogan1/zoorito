import { SITE } from "./site.js";
import { tokens } from "./ui/tokens.js";

const BAND = 0.105;

export function photoCard(photo, page = document) {
  const { width, height } = photo;
  const band = Math.round(Math.min(width, height) * BAND);
  const card = page.createElement("canvas");
  card.width = width;
  card.height = height + band;
  const ink = card.getContext("2d");
  ink.drawImage(photo, 0, 0);
  ink.fillStyle = tokens.color["toy-ink"];
  ink.fillRect(0, height, width, band);
  ink.fillStyle = tokens.color["toy-cream"];
  ink.textBaseline = "middle";
  const middle = height + band * 0.53;
  const edge = band * 0.45;
  ink.font = `${Math.round(band * 0.56)}px "Lilita One"`;
  ink.fillText("Zoorito", edge, middle);
  ink.font = `700 ${Math.round(band * 0.36)}px Nunito`;
  ink.textAlign = "right";
  ink.fillText(SITE, width - edge, middle);
  return card.toDataURL("image/jpeg", 0.9);
}

export function photoFile(url, name) {
  const bytes = Uint8Array.from(atob(url.split(",")[1]), (char) => char.charCodeAt(0));
  return new File([bytes], name, { type: "image/jpeg" });
}

export const canShare = (file, page = navigator) => !!page.share && !!page.canShare?.({ files: [file] });

export async function sharePhoto(file, text, page = navigator) {
  try {
    await page.share({ files: [file], text });
    return "shared";
  } catch (error) {
    return error.name === "AbortError" ? "closed" : "failed";
  }
}
