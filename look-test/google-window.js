export const WINDOW_READY_MAX = 12000;
const WIDTH = 500;
const HEIGHT = 600;

export const within = (job, longest, code) => {
  let timer;
  const late = new Promise((_, fail) => (timer = setTimeout(() => fail(Object.assign(new Error(code), { code })), longest)));
  return Promise.race([job, late]).finally(() => clearTimeout(timer));
};

const blocked = () => Object.assign(new Error("popup blocked"), { code: "auth/popup-blocked" });

const place = ({ screen }) => {
  const left = Math.max(0, (screen.availWidth - WIDTH) / 2);
  const top = Math.max(0, (screen.availHeight - HEIGHT) / 2);
  return `width=${WIDTH},height=${HEIGHT},left=${left},top=${top},scrollbars=yes,resizable=yes`;
};

const canHandOver = (page) => {
  try {
    const { open } = page;
    page.open = open;
    return true;
  } catch {
    return false;
  }
};

export function openGoogleWindow(waiting, page = window) {
  if (page.navigator.standalone) return { use: (enter) => enter(), close: () => {} };
  if (!canHandOver(page)) throw blocked();
  const popup = page.open("", "_blank", place(page));
  if (!popup) throw blocked();
  popup.document.title = waiting;
  popup.document.body.textContent = waiting;

  return {
    close: () => popup.close(),
    async use(enter) {
      if (popup.closed) throw Object.assign(new Error("popup closed"), { code: "auth/popup-closed-by-user" });
      const open = page.open;
      const giveBack = () => {
        if (page.open === handOver) page.open = open;
      };
      const handOver = (url) => {
        giveBack();
        popup.location.replace(url);
        return popup;
      };
      page.open = handOver;
      try {
        return await enter();
      } finally {
        giveBack();
      }
    },
  };
}
