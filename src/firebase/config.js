import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Offline persistence via the modern initializeFirestore() cache config —
// replaces the deprecated enableIndexedDbPersistence()/
// enableMultiTabIndexedDbPersistence() APIs. persistentMultipleTabManager
// lets several open tabs share one IndexedDB-backed cache instead of the old
// APIs' single-tab-wins failure mode ('failed-precondition' in every other
// tab). If IndexedDB isn't available at all (private browsing in some
// browsers, older/unsupported browsers, non-browser test environments),
// initializeFirestore throws synchronously — caught here and replaced with
// the plain in-memory Firestore instance so the app still runs, just without
// an offline cache.
let db;
try {
  db = initializeFirestore(app, {
    localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
  });
} catch (err) {
  console.warn(
    '[firebase/config] Persistent offline cache unavailable in this browser — falling back to the default in-memory Firestore cache.',
    err,
  );
  db = getFirestore(app);
}

export { db };
export const storage = getStorage(app);
