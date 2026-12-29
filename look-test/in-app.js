const MARKS = /Instagram|FBAN|FBAV|FB_IAB|musical_ly|BytedanceWebview|TikTok|Snapchat|Pinterest\/|LinkedInApp|Barcelona|Line\/|; wv\)/i;
const APPLE = /iPhone|iPad|iPod/;
const SAFARI = /^(?!.*(Chrome|Chromium|Android)).*AppleWebKit/;

export const insideApp = (page = globalThis.navigator) => MARKS.test(page?.userAgent || "") && !page.standalone;

export const forgetsVisits = (page = globalThis.navigator) => {
  const agent = page?.userAgent || "";
  return !page?.standalone && (APPLE.test(agent) || SAFARI.test(agent));
};

export async function copyText(text, page = globalThis) {
  try {
    await page.navigator.clipboard.writeText(text);
    return true;
  } catch {
    const field = page.document.createElement("textarea");
    field.value = text;
    field.readOnly = true;
    page.document.body.append(field);
    field.select();
    field.setSelectionRange(0, text.length);
    let copied = false;
    try {
      copied = page.document.execCommand("copy");
    } finally {
      field.remove();
    }
    return copied;
  }
}

export function keepStorage(page = globalThis.navigator) {
  if (/Firefox/.test(page.userAgent)) return;
  page.storage?.persist?.().catch(() => {});
}
