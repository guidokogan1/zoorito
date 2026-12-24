const KEY = "zoorito-google-visit";
const DOOR = "https://accounts.google.com/o/oauth2/v2/auth";
const LONGEST = 30 * 60_000;

const wrong = (code) => Object.assign(new Error(code), { code });

export const readToken = (token) => {
  const body = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
  return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(body), (char) => char.charCodeAt(0))));
};

export function leaveForGoogle({ purpose, clientId, page = window, now = Date.now }) {
  const visit = { purpose, state: page.crypto.randomUUID(), nonce: page.crypto.randomUUID(), at: now() };
  page.localStorage.setItem(KEY, JSON.stringify(visit));
  const url = new URL(DOOR);
  url.search = new URLSearchParams({
    client_id: clientId,
    redirect_uri: page.location.origin + "/",
    response_type: "id_token",
    scope: "openid email profile",
    prompt: "select_account",
    hl: "es",
    state: visit.state,
    nonce: visit.nonce,
  });
  page.addEventListener("pageshow", (event) => event.persisted && page.location.reload());
  page.location.assign(url.href);
  return new Promise(() => {});
}

export function returnFromGoogle({ clientId, page = window, now = Date.now }) {
  const answer = new URLSearchParams(page.location.hash.slice(1));
  if (!answer.has("state") || !(answer.has("id_token") || answer.has("error"))) return null;
  page.history.replaceState(null, "", page.location.pathname + page.location.search);
  let visit = null;
  try {
    visit = JSON.parse(page.localStorage.getItem(KEY));
    page.localStorage.removeItem(KEY);
  } catch {
    return null;
  }
  if (!visit || visit.state !== answer.get("state")) return null;
  const { purpose } = visit;
  if (answer.get("error") === "access_denied") return { purpose, problem: wrong("auth/popup-closed-by-user") };
  try {
    const idToken = answer.get("id_token");
    const { nonce, aud, sub } = readToken(idToken);
    if (nonce !== visit.nonce || aud !== clientId || now() - visit.at > LONGEST) throw wrong("auth/visit");
    return { purpose, idToken, sub };
  } catch {
    return { purpose, problem: wrong("auth/visit") };
  }
}
