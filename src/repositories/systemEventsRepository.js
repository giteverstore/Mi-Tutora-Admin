import { collection, query, limit, getCountFromServer } from 'firebase/firestore';
import { db, auth } from '../firebase/config';

// Unified status vocabulary every check (real or placeholder) must return,
// so the UI never needs to know which services are wired up yet.
export const SERVICE_KEYS = {
  FIRESTORE: 'firestore',
  AUTH: 'auth',
  CLOUD_FUNCTIONS: 'cloudFunctions',
  PAYMENT_GATEWAY: 'paymentGateway',
  NOTIFICATION_SERVICE: 'notificationService',
  STORAGE: 'storage',
};

function nowIso() {
  return new Date().toISOString();
}

// Lightweight connectivity probe — a server-side count against a tiny,
// otherwise-unused collection. Cheaper than a document read and never
// duplicates data the dashboard already fetches elsewhere.
async function checkFirestore() {
  const startedAt = Date.now();
  try {
    await getCountFromServer(query(collection(db, 'id_counters'), limit(1)));
    return { status: 'healthy', message: `Responded in ${Date.now() - startedAt}ms`, checkedAt: nowIso() };
  } catch (err) {
    return { status: 'critical', message: err?.message ?? 'Firestore read failed', checkedAt: nowIso() };
  }
}

// Refreshes (or reuses a cached, still-valid) ID token — a real round trip to
// Firebase Auth without forcing an unnecessary refresh on every dashboard load.
async function checkAuth() {
  const startedAt = Date.now();
  try {
    if (!auth.currentUser) {
      return { status: 'warning', message: 'No authenticated session', checkedAt: nowIso() };
    }
    await auth.currentUser.getIdToken(false);
    return { status: 'healthy', message: `Session verified in ${Date.now() - startedAt}ms`, checkedAt: nowIso() };
  } catch (err) {
    return { status: 'critical', message: err?.message ?? 'Auth session check failed', checkedAt: nowIso() };
  }
}

// No backend integration yet. Future tickets replace this with a real check
// for that service — the returned shape never changes, so the UI doesn't either.
function pendingIntegration() {
  return { status: 'unknown', message: 'Integration Pending', checkedAt: null };
}

export const SystemEventsRepository = {
  // One-shot on dashboard load — no polling/snapshot listeners here.
  async checkAll() {
    const [firestore, authStatus] = await Promise.all([checkFirestore(), checkAuth()]);
    return {
      [SERVICE_KEYS.FIRESTORE]: firestore,
      [SERVICE_KEYS.AUTH]: authStatus,
      [SERVICE_KEYS.CLOUD_FUNCTIONS]: pendingIntegration(),
      [SERVICE_KEYS.PAYMENT_GATEWAY]: pendingIntegration(),
      [SERVICE_KEYS.NOTIFICATION_SERVICE]: pendingIntegration(),
      [SERVICE_KEYS.STORAGE]: pendingIntegration(),
    };
  },
};
