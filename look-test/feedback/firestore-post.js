const HOST = "https://firestore.googleapis.com";
const LIST_MAX = 200;
const LIST_FIELDS = ["kind", "about", "often", "level", "text", "name", "at"];
const WAIT_MS = 20000;

const trouble = (code, status = 0) => Object.assign(new Error(code), { code, status });
const codeFor = (status) => (status === 401 || status === 403 ? "refused" : status === 400 ? "invalid" : "waiting");
const wrap = (value) => (typeof value === "number" ? { integerValue: String(value) } : { stringValue: value });
const unwrap = (value) => (value.integerValue !== undefined ? Number(value.integerValue) : value.timestampValue !== undefined ? Date.parse(value.timestampValue) : (value.stringValue ?? ""));
const plainOf = (fields = {}) => Object.fromEntries(Object.entries(fields).map(([field, value]) => [field, unwrap(value)]));
const nameIn = (state) => {
  try {
    return String(JSON.parse(state).name || "").slice(0, 40);
  } catch {
    return "";
  }
};

export function createFirestorePost({ projectId, apiKey = "", host = HOST, token = async () => "", ask = (...args) => fetch(...args) }) {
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
    if (!answer.ok) throw trouble(codeFor(answer.status), answer.status);
    return answer.json();
  };

  return {
    async send(report) {
      const { id, ...rest } = report;
      const fields = Object.fromEntries(Object.entries({ ...rest, name: nameIn(report.state) }).map(([field, value]) => [field, wrap(value)]));
      const write = {
        update: { name: `${root}/reports/${id}`, fields },
        updateTransforms: [{ fieldPath: "at", setToServerValue: "REQUEST_TIME" }],
        currentDocument: { exists: false },
      };
      await call(":commit", { body: { writes: [write] } }).catch((error) => {
        if (error.status !== 409) throw error;
      });
    },
    async list() {
      const structuredQuery = {
        from: [{ collectionId: "reports" }],
        select: { fields: LIST_FIELDS.map((fieldPath) => ({ fieldPath })) },
        orderBy: [{ field: { fieldPath: "at" }, direction: "DESCENDING" }],
        limit: LIST_MAX,
      };
      const rows = await call(":runQuery", { body: { structuredQuery }, signed: true });
      return rows.filter(({ document }) => document).map(({ document }) => ({ id: document.name.split("/").at(-1), ...plainOf(document.fields) }));
    },
    async read(id) {
      const { fields } = await call("/reports/" + encodeURIComponent(id), { method: "GET", signed: true });
      const { at, name, ...report } = plainOf(fields);
      return { report: { ...report, id }, at };
    },
    async remove(id) {
      await call("/reports/" + encodeURIComponent(id), { method: "DELETE", signed: true });
    },
  };
}
