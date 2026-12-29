import { feedbackConfig } from "./config.js";
import { createFirestorePost } from "./firestore-post.js";
import { createLocalPost } from "./local-post.js";

const LOCAL = ["localhost", "127.0.0.1"];

export function createDoor({ config = feedbackConfig, place = location } = {}) {
  if (LOCAL.includes(place.hostname) && new URLSearchParams(place.search).has("buzon")) return { state: "open", post: createLocalPost(), start: async () => ({ id: "" }), leave: null };
  if (!config.projectId) return { state: "off" };
  let auth = null;
  let sdk = null;
  const load = async () => {
    sdk = await import("../lib/firebase.js");
    auth = sdk.initializeAuth(sdk.initializeApp(config), { persistence: [sdk.browserLocalPersistence], popupRedirectResolver: sdk.browserPopupRedirectResolver });
    auth.languageCode = "es";
    return new Promise((resolve) => sdk.onAuthStateChanged(auth, resolve));
  };
  const who = (user) => (user ? { id: user.uid } : null);
  return {
    state: "closed",
    post: createFirestorePost({ ...config, token: () => auth?.currentUser?.getIdToken() ?? "" }),
    start: async () => who(await load()),
    enter: async () => who((await sdk.signInWithPopup(auth, new sdk.GoogleAuthProvider())).user),
    leave: () => sdk.signOut(auth),
  };
}
