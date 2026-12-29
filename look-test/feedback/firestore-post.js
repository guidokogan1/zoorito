const HOST = "https://firestore.googleapis.com";
const PAGE = 200;
const DELETE_AT_ONCE = 20;
const LIST_FIELDS = ["kind", "about", "often", "level", "text", "at"];
const WAIT_MS = 20000;

const trouble = (code, status = 0) => Object.assign(new Error(code), { code, status });
const codeFor = (status) => (status === 401 || status === 403 ? "refused" : status === 400 ? "invalid" : "waiting");
const wrap = (value) => (typeof value === "number" ? { integerValue: String(value) } : { stringValue: value });
const unwrap = (value) => (value.integerValue !== undefined ? Number(value.integerValue) : value.timestampValue !== undefined ? Date.parse(value.timestampValue) : (value.stringValue ?? ""));
const plainOf = (fields = {}) => Object.fromEntries(Object.entries(fields).map(([field, value]) => [field, unwrap(value)]));
const reasonIn = async (answer) => (await answer.json().catch(() => null))?.error?.status || "";

export function createFirestorePost({ projectId, apiKey = "", host = HOST, token = async () => "", page = PAGE, ask = (...args) => fetch(...args) }) {
  const root = `projects/${projectId}/databases/(default)/documents`;
  const call = async (path, { method = "POST", body, signed = false } = {}) => {
    const pass = signed ? await token() : "";
    let answer;
    try {
      answer = await ask(`${host}/v1/${root}${path}${apiKey ? (path.includes("?") ? "&" : "?") + "key=" + apiKey : ""}`, {
        method,
        headers: { "Content-Type": "application/json", ...(pass ? { Authorization: "Bearer " + pass } : {}) },
        body: body && JSON.stringify(body),
        signal: AbortSignal.timeout(WAIT_MS),
      });
    } catch {
      throw trouble("waiting");
    }
    if (!answer.ok) throw Object.assign(trouble(codeFor(answer.status), answer.status), { already: (await reasonIn(answer)) === "ALREADY_EXISTS" });
    return answer.json();
  };

  return {
    async send(report) {
      const { id, ...rest } = report;
      const fields = Object.fromEntries(Object.entries(rest).map(([field, value]) => [field, wrap(value)]));
      const stamp = [{ fieldPath: "at", setToServerValue: "REQUEST_TIME" }];
      const gate = { update: { name: `${root}/gate/last`, fields: { id: wrap(id) } }, updateTransforms: stamp };
      const write = {
        update: { name: `${root}/reports/${id}`, fields },
        updateTransforms: stamp,
        currentDocument: { exists: false },
      };
      await call(":commit", { body: { writes: [write, gate] } }).catch((error) => {
        if (!error.already) throw error;
      });
    },
    async list(after = null) {
      const structuredQuery = {
        from: [{ collectionId: "reports" }],
        select: { fields: LIST_FIELDS.map((fieldPath) => ({ fieldPath })) },
        orderBy: ["at", "__name__"].map((fieldPath) => ({ field: { fieldPath }, direction: "DESCENDING" })),
        limit: page,
        ...(after && { startAt: { values: [{ timestampValue: after.at }, { referenceValue: after.name }], before: false } }),
      };
      const found = (await call(":runQuery", { body: { structuredQuery }, signed: true })).map(({ document }) => document).filter(Boolean);
      const last = found.length === page && found.at(-1);
      return {
        rows: found.map(({ name, fields }) => ({ id: name.split("/").at(-1), ...plainOf(fields) })),
        next: last ? { at: last.fields.at.timestampValue, name: last.name } : null,
      };
    },
    async read(id) {
      const { fields } = await call("/reports/" + encodeURIComponent(id), { method: "GET", signed: true });
      const { at, ...report } = plainOf(fields);
      return { report: { ...report, id }, at };
    },
    async remove(ids, done = () => {}) {
      for (let from = 0; from < ids.length; from += DELETE_AT_ONCE) {
        const some = ids.slice(from, from + DELETE_AT_ONCE);
        await call(":commit", { body: { writes: some.map((id) => ({ delete: `${root}/reports/${id}` })) }, signed: true });
        done(some);
      }
    },
  };
}
