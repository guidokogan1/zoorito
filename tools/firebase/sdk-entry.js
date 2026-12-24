export { initializeApp } from "firebase/app";
export { initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, browserPopupRedirectResolver, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signInWithCredential, reauthenticateWithPopup, signOut, deleteUser, connectAuthEmulator } from "firebase/auth";
export { getFirestore, connectFirestoreEmulator, collection, doc, getDocs, query, setDoc, where, writeBatch } from "firebase/firestore/lite";
