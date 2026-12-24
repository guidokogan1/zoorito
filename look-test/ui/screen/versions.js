import { strings } from "../../content/strings.js";
import { Dialog } from "../dialog.js";
import { esc } from "../kit/html.js";
import { Button } from "../kit/index.js";
import { MenuRows } from "./zoo-menu.js";

const text = strings.versions;

const wrap = (title, body) =>
  Dialog({
    title,
    size: "s",
    body:
      '<div class="zk-save">' +
      body +
      '<p class="zk-account-have">' +
      Button({ label: text.back, role: "ghost", size: "s", id: "versionsBack" }) +
      "</p></div>",
  });

export const VersionsLink = () => '<p class="zk-account-have">' + Button({ label: text.open, role: "ghost", size: "s", icon: "undo", id: "versionsOpen" }) + "</p>";

export function VersionsHome({ zoos, bin }) {
  return wrap(
    text.title,
    '<p class="lead">' +
      esc(text.lead) +
      "</p>" +
      MenuRows([
        ...zoos.map(({ id, name }) => ({ id, icon: "recinto", tone: "good", label: name, hint: text.ofZoo })),
        { id: bin, icon: "tacho", label: text.bin, hint: text.binHint },
      ]),
  );
}

export function VersionsList({ title, rows = null, note = "" }) {
  return wrap(title, rows?.length ? MenuRows(rows) : '<p class="lead" role="status">' + esc(note) + "</p>");
}
