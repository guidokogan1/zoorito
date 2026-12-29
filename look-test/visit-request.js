import { DAY } from "./content/freeplay.js";

export function tendVisit(request, happy, gt, gdt) {
  if (!request || request.see || request.done || !happy) return false;
  request.stay = (request.stay || 0) + gdt;
  if (request.stay < DAY) {
    request.until = Math.max(request.until, gt + DAY - request.stay + 1);
    return false;
  }
  request.done = true;
  return true;
}
