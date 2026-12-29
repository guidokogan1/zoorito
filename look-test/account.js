import { firebaseConfig, googleClientId, returnAllowed } from "./firebase-config.js";
import { leaveForGoogle, returnFromGoogle } from "./google-visit.js";
import { openGoogleWindow } from "./google-window.js";
import { strings } from "./content/strings.js";

const HOME = "zoorito.vercel.app";
const LOCAL = ["localhost", "127.0.0.1"];

export const accountsHere = () => !window.claude && (location.hostname === HOME || LOCAL.includes(location.hostname));

const WINDOW_READY_MAX = 12000;
const SESSION_SHELF = "firebaseLocalStorageDb";

const within = (job, longest, code) => {
  let timer;
  const late = new Promise((_, fail) => (timer = setTimeout(() => fail(Object.assign(new Error(code), { code })), longest)));
  return Promise.race([job, late]).finally(() => clearTimeout(timer));
};

const emulated = () => (LOCAL.includes(location.hostname) ? new URLSearchParams(location.search).get("emu") : null);

const canReturn = () => (LOCAL.includes(location.hostname) ? new URLSearchParams(location.search).has("visita") : returnAllowed);

const goesAndReturns = () => canReturn() && (matchMedia("(pointer: coarse)").matches || !!navigator.standalone);

export function createAccount() {
  const visit = returnFromGoogle({ clientId: googleClientId });
  let ready = null;
  let kit = null;
  let user = null;
  let googleWindow = null;

  const load = () =>
    (ready ||= (async () => {
      const sdk = await import("./lib/firebase.js");
      const app = sdk.initializeApp(firebaseConfig);
      const auth = sdk.initializeAuth(app, {
        persistence: [sdk.indexedDBLocalPersistence, sdk.browserLocalPersistence],
        popupRedirectResolver: emulated() ? undefined : sdk.browserPopupRedirectResolver,
      });
      const db = sdk.getFirestore(app);
      if (emulated()) {
        sdk.connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
        sdk.connectFirestoreEmulator(db, "127.0.0.1", 8080);
      }
      auth.languageCode = "es";
      kit = { sdk, auth, db };
      await new Promise((resolve) =>
        sdk.onAuthStateChanged(auth, (next) => {
          user = next;
          resolve();
        }),
      );
      return kit;
    })().catch((error) => {
      ready = null;
      throw error;
    }));

  const prepareWindow = () =>
    (googleWindow ||= (async () => {
      const { auth } = await load();
      await auth._popupRedirectResolver?._initialize(auth);
    })().catch((error) => {
      googleWindow = null;
      throw error;
    }));

  const saves = () => kit.sdk.collection(kit.db, "users", user.uid, "saves");
  const versions = () => kit.sdk.collection(kit.db, "users", user.uid, "versions");
  const eraseAll = async (refs) => {
    for (let from = 0; from < refs.length; from += 400) {
      const batch = kit.sdk.writeBatch(kit.db);
      refs.slice(from, from + 400).forEach((ref) => batch.delete(ref));
      await batch.commit();
    }
  };
  const provider = () => {
    const google = new kit.sdk.GoogleAuthProvider();
    google.setCustomParameters({ prompt: "select_account" });
    return google;
  };
  const visitGoogle = (purpose) => leaveForGoogle({ purpose, clientId: googleClientId });
  const throughWindow = async (enter) => {
    const google = openGoogleWindow(strings.account.opening);
    try {
      await within(prepareWindow(), WINDOW_READY_MAX, "auth/slow");
      return await google.use(enter);
    } catch (error) {
      google.close();
      throw error;
    }
  };
  const throughGoogle = (purpose, enter) =>
    throughWindow(enter).catch((error) => {
      if (error.code === "auth/popup-blocked" && canReturn()) return visitGoogle(purpose);
      throw error;
    });
  const enterWith = async ({ idToken, problem }) => {
    if (problem) throw problem;
    await load();
    const result = await kit.sdk.signInWithCredential(kit.auth, kit.sdk.GoogleAuthProvider.credential(idToken));
    user = result.user;
    return user;
  };
  const proveAgain = async (proof) => {
    await session();
    if (!proof.problem && user.providerData[0]?.uid !== proof.sub) throw Object.assign(new Error("other account"), { code: "auth/user-mismatch" });
    await enterWith(proof);
  };
  const session = async () => {
    await load();
    if (!user) throw Object.assign(new Error("no session"), { code: "auth/no-session" });
  };

  return {
    get user() {
      return user && { uid: user.uid, email: user.email || "" };
    },
    visit,
    warm: () => (goesAndReturns() ? load() : prepareWindow()).catch(() => null),
    restore: () => load().then(() => user),
    async remembered() {
      const shelves = (await indexedDB.databases?.()) || [];
      if (!shelves.some(({ name }) => name === SESSION_SHELF)) return null;
      await load();
      return user;
    },
    async signIn(opened = () => {}, proof = null) {
      if (proof) return enterWith(proof);
      if (goesAndReturns()) return visitGoogle("join");
      const name = emulated();
      if (name) await load();
      const result = name
        ? await kit.sdk.signInWithCredential(kit.auth, kit.sdk.GoogleAuthProvider.credential(JSON.stringify({ sub: name, email: name + "@example.com", email_verified: true })))
        : await throughGoogle("join", () => {
            const entering = kit.sdk.signInWithPopup(kit.auth, provider());
            opened();
            return entering;
          });
      user = result.user;
      return user;
    },
    async signOut() {
      await load();
      await kit.sdk.signOut(kit.auth);
      user = null;
    },
    async erase(proof = null) {
      if (proof) await proveAgain(proof);
      else if (goesAndReturns()) await visitGoogle("erase");
      else if (!emulated())
        await throughGoogle("erase", async () => {
          await session();
          await kit.sdk.reauthenticateWithPopup(user, provider());
        });
      await session();
      const { sdk } = kit;
      const closed = sdk.doc(kit.db, "users", user.uid, "meta", "closed");
      await sdk.setDoc(closed, {}).catch(() => {});
      try {
        for (const shelf of [versions(), saves()]) await eraseAll((await sdk.getDocs(shelf)).docs.map((one) => one.ref));
        await sdk.deleteUser(user);
      } catch (error) {
        await eraseAll([closed]).catch(() => {});
        throw error;
      }
      user = null;
    },
    versions: {
      async list(ring) {
        await session();
        const { getDocs, query, where } = kit.sdk;
        return (await getDocs(query(versions(), where("ring", "==", ring)))).docs.map((one) => one.data());
      },
      async put(entry) {
        await session();
        await kit.sdk.setDoc(kit.sdk.doc(versions(), entry.ring + "_" + entry.slot), entry);
      },
      async drop(shelf) {
        await session();
        await eraseAll(shelf.map(({ ring, slot }) => kit.sdk.doc(versions(), ring + "_" + slot)));
      },
    },
    remote: {
      async list() {
        await session();
        const found = await kit.sdk.getDocs(saves());
        return found.docs.map((one) => ({ key: one.id, ...one.data() }));
      },
      async push(items) {
        await session();
        const batch = kit.sdk.writeBatch(kit.db);
        for (const { key, ...data } of items) batch.set(kit.sdk.doc(saves(), key), data);
        try {
          await batch.commit();
        } catch (error) {
          throw Object.assign(error, { stale: error.code === "permission-denied" });
        }
      },
    },
  };
}
