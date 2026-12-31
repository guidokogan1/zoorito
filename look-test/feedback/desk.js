import { FeedbackEnd, FeedbackForm, FeedbackKinds } from "../ui/screen/feedback.js";
import { Button, IconButton } from "../ui/kit/index.js";
import { accountsHere } from "../account.js";
import { feedbackConfig } from "./config.js";
import { describeDevice } from "./device.js";
import { createFirestorePost } from "./firestore-post.js";
import { createLocalPost } from "./local-post.js";
import { createOutbox } from "./outbox.js";
import { buildReport } from "./report.js";
import { createStuckWatch } from "./stuck.js";
import { words } from "./words.js";

const LOCAL = ["localhost", "127.0.0.1"];
const LOOK_EVERY = 500;
const FIRST_FLUSH = 15000;
const OFFER_MS = 14000;
const OFFERED = "zoorito-buzon-ofrecido";

const shelf = () => {
  try {
    return localStorage;
  } catch {
    const kept = new Map();
    return { getItem: (key) => kept.get(key) ?? null, setItem: (key, value) => void kept.set(key, value) };
  }
};

export function postHere({ config = feedbackConfig, place = location, storage = shelf() } = {}) {
  if (LOCAL.includes(place.hostname) && new URLSearchParams(place.search).has("buzon")) return createLocalPost({ storage });
  return config.projectId && accountsHere() ? createFirestorePost(config) : null;
}

export function createDesk({ flight, witness, game, view, toast, post = postHere(), storage = shelf() }) {
  if (!post) return { on: false, open() {}, watch() {} };
  const outbox = createOutbox({ post, storage });
  const drafts = {};
  const { box } = view;
  let shot = "";
  let sentNow = null;
  let fromMenu = true;

  const offered = () => {
    try {
      return JSON.parse(storage.getItem(OFFERED)) || [];
    } catch {
      return [];
    }
  };
  const stuck = createStuckWatch({
    told: offered(),
    remember(levels) {
      try {
        storage.setItem(OFFERED, JSON.stringify(levels));
      } catch {}
    },
  });

  const show = (html) => flight.hush(() => view.show(html));
  const draftOf = (kind) => (drafts[kind] ??= { text: "", about: "", often: "", shot: true });
  const deviceNow = () => ({ device: describeDevice(navigator.userAgent, navigator.maxTouchPoints), screen: `${innerWidth}×${innerHeight} @${Math.round(devicePixelRatio * 10) / 10}` });
  const lines = () => {
    const { list, level, free } = words;
    const { place } = game.now();
    const { device, screen } = deviceNow();
    return [list.yours, list.where(place.free ? free : place.label ? place.label + ", " + place.name : level(place.number, place.name)), list.steps(flight.steps().length), list.save, ...(shot ? [list.picture] : []), list.device(`${device}, pantalla de ${screen.split(" ")[0]}, y la versión del juego`)];
  };

  const choose = () => {
    show(FeedbackKinds({ goals: fromMenu && game.inLevel() }));
    box.querySelector("[data-see]")?.addEventListener("click", () => {
      view.click();
      game.showGoals();
    });
    box.querySelectorAll("[data-kind]").forEach((button) =>
      button.addEventListener("click", () => {
        view.click();
        if (button.dataset.kind === "lost" && fromMenu && game.inLevel()) game.showGoals();
        else write(button.dataset.kind);
      }),
    );
  };

  const press = (field, draft) =>
    box.querySelectorAll(`[data-${field}]`).forEach((chip) =>
      chip.addEventListener("click", () => {
        view.click();
        draft[field] = draft[field] === chip.dataset[field] ? "" : chip.dataset[field];
        box.querySelectorAll(`[data-${field}]`).forEach((one) => {
          const on = one.dataset[field] === draft[field];
          one.setAttribute("aria-pressed", String(on));
          one.dataset.role = on ? "reward" : "surface";
        });
        box.querySelector("#tellMiss").textContent = "";
      }),
    );

  const write = (kind) => {
    const draft = draftOf(kind);
    show(FeedbackForm({ kind, draft, shot, sent: lines() }));
    const text = box.querySelector("#tellText");
    text.addEventListener("input", () => {
      draft.text = text.value;
      box.querySelector("#tellMiss").textContent = "";
    });
    press("about", draft);
    press("often", draft);
    const toggle = box.querySelector("#tellShot");
    toggle?.addEventListener("click", () => {
      draft.shot = !draft.shot;
      toggle.setAttribute("aria-checked", String(draft.shot));
      toggle.closest(".zk-tell-shot").toggleAttribute("data-off", !draft.shot);
    });
    const what = box.querySelector(".zk-tell-what");
    what.addEventListener("toggle", () => what.open && what.scrollIntoView({ block: "nearest" }));
    box.querySelector("#tellBack").addEventListener("click", () => {
      view.click();
      choose();
    });
    box.querySelector("#tellSend").addEventListener("click", () => send(kind, draft));
    if (matchMedia("(hover: hover) and (pointer: fine)").matches) text.focus({ preventScroll: true });
  };

  const send = async (kind, draft) => {
    if (sentNow) return;
    if (!draft.text.trim() && !draft.about && !draft.often) {
      box.querySelector("#tellMiss").textContent = words.empty;
      box.querySelector("#tellText").focus();
      return;
    }
    const button = box.querySelector("#tellSend");
    button.setAttribute("aria-busy", "true");
    button.disabled = true;
    button.textContent = words.sending;
    const now = game.now();
    const report = buildReport({
      kind,
      ...draft,
      shot: draft.shot ? shot : "",
      level: now.place.free ? "free" : now.place.number,
      state: { ...now.state, ...deviceNow() },
      steps: flight.steps(),
      save: now.save,
    });
    sentNow = outbox.submit(report);
    const end = await sentNow;
    sentNow = null;
    if (end === "sent" || end === "kept") delete drafts[kind];
    if (!button.isConnected) {
      toast.show(words.thanks[end], { ms: 2600, status: end === "failed" ? "error" : "good" });
      return;
    }
    show(FeedbackEnd(end));
    box.querySelector("#tellAgain")?.addEventListener("click", () => {
      view.click();
      write(kind);
    });
  };

  const open = (menu = true) => {
    fromMenu = menu;
    shot = game.picture();
    choose();
  };

  const offer = () => {
    const pair = document.createElement("span");
    pair.className = "zk-tell-offer";
    pair.innerHTML = Button({ label: words.tell, role: "primary", size: "s", id: "offerTell" }) + IconButton({ kind: "close", role: "surface", label: words.notNow, id: "offerNo" });
    toast.show(words.offer, { ms: OFFER_MS, icon: "charla", action: pair });
    pair.querySelector("#offerTell").addEventListener("click", () => {
      toast.hide();
      open();
    });
    pair.querySelector("#offerNo").addEventListener("click", () => toast.hide());
  };

  return {
    on: true,
    open,
    watch() {
      let last = performance.now();
      setInterval(() => {
        const now = performance.now();
        const seconds = Math.min(1, (now - last) / 1000);
        last = now;
        if (document.hidden) return;
        const pulse = game.pulse();
        if (!pulse) return;
        witness.see(pulse);
        if (pulse.playing && stuck.see({ ...pulse, missed: flight.refusals, seconds })) offer();
      }, LOOK_EVERY);
      setTimeout(() => outbox.flush(), FIRST_FLUSH);
      addEventListener("online", () => outbox.flush());
    },
  };
}
