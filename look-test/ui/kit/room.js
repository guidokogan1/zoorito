export const roomFor = (text) => String(text).replace(/\d/g, "0");

export function reserveRoom(el, text, least = 1) {
  const room = roomFor(text).padStart(least, "0");
  if (room.length > (el.dataset.room || "").length) el.dataset.room = room;
}

export function shortMoney(amount) {
  const thousands = amount / 1000;
  const [whole, tenth] = [Math.floor(thousands), Math.floor(thousands * 10) % 10];
  return thousands < 100 ? `${whole},${tenth}k` : `${whole}k`;
}
