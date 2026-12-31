export { initializeApp } from 'firebase/app';
export { initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, connectAuthEmulator, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, reauthenticateWithPopup, signInWithCredential, browserPopupRedirectResolver, signOut } from 'firebase/auth';
export { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, connectFirestoreEmulator, collection, doc, getDocFromServer, writeBatch, query, where, onSnapshot, setDoc, deleteDoc, deleteField } from 'firebase/firestore';
