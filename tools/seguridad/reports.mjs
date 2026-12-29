import { readFileSync } from "node:fs";
import { createFirestorePost } from "../../look-test/feedback/firestore-post.js";
import { CAPS, buildReport, newId, readReport } from "../../look-test/feedback/report.js";

const HOST = process.argv[2] || "http://127.0.0.1:5728";
const projectId = "demo-buzon";
const ROOT = `projects/${projectId}/databases/(default)/documents`;
const rules = readFileSync(new URL("../firebase/reports.rules", import.meta.url), "utf8");
const b64 = (piece) => Buffer.from(JSON.stringify(piece)).toString("base64url");
const pass = (uid, provider = "google.com") => `${b64({ alg: "none", typ: "JWT" })}.${b64({ sub: uid, user_id: uid, iss: "https://securetoken.google.com/" + projectId, aud: projectId, iat: 1, exp: 9e9, auth_time: 1, firebase: { sign_in_provider: provider, identities: {} } })}.`;
const ask = async (path, options = {}) => {
  const answer = await fetch(HOST + path, { ...options, headers: { "Content-Type": "application/json", ...options.headers } });
  return { status: answer.status, body: await answer.text() };
};

let wrong = 0;
const check = (name, got, expected) => {
  const good = String(got) === String(expected);
  if (!good) wrong++;
  console.log(good ? "bien" : "MAL ", name, "·", got, good ? "" : `(se esperaba ${expected})`);
};

await ask(`/emulator/v1/${ROOT}`, { method: "DELETE" });
const set = await ask(`/emulator/v1/projects/${projectId}:securityRules`, { method: "PUT", body: JSON.stringify({ rules: { files: [{ name: "r", content: rules }] } }) });
if (set.status !== 200) {
  console.log("reglas rechazadas", set.body.slice(0, 600));
  process.exit(1);
}
await ask(`/v1/${ROOT}/admins/admin1`, { method: "PATCH", headers: { Authorization: "Bearer owner" }, body: JSON.stringify({ fields: {} }) });

const postOf = (uid, provider, page) => createFirestorePost({ projectId, page, host: HOST, token: async () => (uid ? pass(uid, provider) : "") });
const player = postOf("");
const owner = postOf("admin1");
const outcome = (job) => job.then(() => "ok", (error) => error.status);
const zoo = { v: 5, lv: 3, money: 10, spent: 0, earned: 0, encs: [], terr: {}, objs: [], deco: [], paths: {}, anims: [], nid: 0, got: [] };
const report = (more) => buildReport({ kind: "broken", about: "pens", often: "always", text: "No me deja poner un corral", level: 4, state: { name: "La laguna" }, steps: [{ t: 1, k: "open", w: "Corral" }], save: zoo, ...more });

const first = report();
check("un jugador sin cuenta envía", await outcome(player.send(first)), "ok");
check("el mismo mensaje dos veces no se duplica", await outcome(player.send({ ...first, text: "otro" })), "ok");
check("quien administra lo lista", (await owner.list()).rows.map(({ level, kind, text }) => [level, kind, text].join("/")), "4/broken/No me deja poner un corral");
const back = await owner.read(first.id);
check("y lo lee igual que salió", JSON.stringify(back.report) === JSON.stringify(first) || Object.keys(first).every((key) => back.report[key] === first[key]), true);
check("con un zoo que se puede abrir", readReport(back.report)?.zoo?.lv, 3);
check("la fecha la pone el servidor", Math.abs(back.at - Date.now()) < 60000, true);

const biggest = { ...report(), text: "ñ".repeat(CAPS.text / 2), state: "x".repeat(CAPS.state), log: "x".repeat(CAPS.log), save: "x".repeat(CAPS.save), shot: "data:image/jpeg;base64," + "A".repeat(CAPS.shot - 23) };
check("todo al tope entra", await outcome(player.send(biggest)), "ok");
for (const [field, cap] of Object.entries(CAPS)) {
  const over = field === "shot" ? "data:image/jpeg;base64," + "A".repeat(cap) : "x".repeat(cap + 1);
  check(`${field} pasado del tope`, await outcome(player.send({ ...report(), [field]: over })), 403);
}

for (const [name, change] of [
  ["un campo de más", { extra: "x" }],
  ["un tipo que no existe", { kind: "spam" }],
  ["un tema que no existe", { about: "<b>" }],
  ["un tema de otro tipo", { kind: "like", about: "pens", often: "" }],
  ["una frecuencia donde no va", { kind: "idea", about: "", often: "always" }],
  ["una foto que no se puede ver", { shot: "data:image/jpeg;base64,<b>" }],
  ["un nivel raro", { level: "../admins" }],
  ["una foto que no es foto", { shot: "https://ejemplo.com/a.png" }],
  ["una foto svg", { shot: "data:image/svg+xml;base64,AAAA" }],
  ["un número donde va texto", { text: 5 }],
  ["otro formato", { v: 2 }],
  ["un id inventado", { id: "hola" }],
]) check(name, await outcome(player.send({ ...report(), ...change })), 403);
const { save, ...lacking } = report();
check("un campo que falta", await outcome(player.send(lacking)), 403);

const raw = (path, fields, who = "") => ask(`/v1/${ROOT}/${path}`, { method: "PATCH", headers: who ? { Authorization: "Bearer " + who } : {}, body: JSON.stringify({ fields }) }).then(({ status }) => status);
check("una fecha inventada", await raw("reports/" + newId(), { ...Object.fromEntries(Object.entries(report()).filter(([key]) => key !== "id").map(([key, value]) => [key, typeof value === "number" ? { integerValue: value } : { stringValue: value }])), at: { timestampValue: "2020-01-01T00:00:00Z" } }), 403);
check("cambiar un mensaje ajeno", await raw("reports/" + first.id, { text: { stringValue: "x" } }), 403);
check("quien administra tampoco los cambia", await raw("reports/" + first.id, { text: { stringValue: "x" } }, pass("admin1")), 403);
check("anotarse para administrar", await raw("admins/mallory", {}, pass("mallory")), 403);
check("escribir en otra colección", await raw("otra/cosa", {}, pass("mallory")), 403);

for (const [name, post] of [
  ["sin cuenta", player],
  ["con otra cuenta", postOf("mallory")],
  ["con contraseña y el id de quien administra", postOf("admin1", "password")],
]) {
  check(`listar ${name}`, await outcome(post.list()), 403);
  check(`leer ${name}`, await outcome(post.read(first.id)), 403);
  check(`eliminar ${name}`, await outcome(post.remove([first.id])), 403);
}
check("ver quién administra", (await ask(`/v1/${ROOT}/admins/admin1`, { headers: { Authorization: "Bearer " + pass("mallory") } })).status, 403);
check("quien administra elimina", await outcome(owner.remove([first.id])), "ok");
check("y ya no está", await outcome(owner.read(first.id)), 404);
const commit = (writes, who = "") => ask(`/v1/${ROOT}:commit`, { method: "POST", headers: who ? { Authorization: "Bearer " + who } : {}, body: JSON.stringify({ writes }) }).then(({ status }) => status);
const stamp = [{ fieldPath: "at", setToServerValue: "REQUEST_TIME" }];
const writeOf = ({ id, ...rest }) => ({ update: { name: `${ROOT}/reports/${id}`, fields: Object.fromEntries(Object.entries(rest).map(([key, value]) => [key, typeof value === "number" ? { integerValue: value } : { stringValue: value }])) }, updateTransforms: stamp, currentDocument: { exists: false } });
const gateOf = (id) => ({ update: { name: `${ROOT}/gate/last`, fields: { id: { stringValue: id } } }, updateTransforms: stamp });
const many = Array.from({ length: 250 }, () => report({ text: "x", save: null }));
for (const size of [2, 9, 18]) check(`${size} de una vez, con una marca`, await commit([...many.slice(0, size).map(writeOf), gateOf(many[0].id)]), 403);
check("entran 250 de una vez, sin la marca", (await commit(many.map(writeOf))) === 200, false);
check("entran 250 de una vez, con una marca", (await commit([...many.map(writeOf), gateOf(many[0].id)])) === 200, false);
check("y no quedó ninguno", (await owner.list()).rows.length, 1);
check("dos de una vez, con dos marcas", await commit([writeOf(many[0]), gateOf(many[0].id), writeOf(many[1]), gateOf(many[1].id)]), 403);
check("uno sin la marca", await commit([writeOf(many[0])]), 403);
check("la marca sola", await commit([gateOf(many[0].id)]), 403);
check("leer la marca", (await ask(`/v1/${ROOT}/gate/last`)).status, 403);
check("eliminar la marca", (await ask(`/v1/${ROOT}/gate/last`, { method: "DELETE" })).status, 403);
for (const one of many.slice(0, 45)) await player.send(one);
check("45 a la vez desde muchos jugadores", (await Promise.all(many.slice(45, 90).map((one) => outcome(player.send(one))))).every((end) => end === "ok"), true);
const paged = postOf("admin1", undefined, 20);
const seen = [];
let more = null;
do {
  const found = await paged.list(more);
  seen.push(...found.rows.map(({ id }) => id));
  more = found.next;
} while (more);
check("de a 20 se ven todos, una vez cada uno", `${seen.length}/${new Set(seen).size}`, "91/91");
check("otra cuenta no elimina varios", await outcome(postOf("mallory").remove(seen)), 403);
let gone = 0;
await owner.remove(seen, (some) => (gone += some.length));
check("quien administra elimina todos", `${gone}/${(await owner.list()).rows.length}`, "91/0");
const closed = rules.replace(/allow create: if [^;]+;/, "allow create: if false;");
await ask(`/emulator/v1/projects/${projectId}:securityRules`, { method: "PUT", body: JSON.stringify({ rules: { files: [{ name: "r", content: closed }] } }) });
check("con el buzón cerrado no entra nada", await outcome(player.send(report())), 403);
console.log(wrong ? `${wrong} mal` : "todo bien");
process.exit(wrong ? 1 : 0);
