import {
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  limit,
  serverTimestamp,
  onSnapshot,
} from 'firebase/firestore';
import { db, auth } from '../firebase/config';

const ADMIN_ACTIVITY = 'admin_activity';

function fromFirestore(snap) {
  const data = snap.data();
  return {
    id: snap.id,
    type: data.type ?? null,
    message: data.message ?? '',
    entityType: data.entityType ?? null,
    entityId: data.entityId ?? null,
    entityName: data.entityName ?? null,
    adminUid: data.adminUid ?? null,
    adminEmail: data.adminEmail ?? null,
    timestamp: data.timestamp?.toDate?.()?.toISOString() ?? null,
  };
}

export const AdminActivityRepository = {
  async record({ type, message, entityType = null, entityId = null, entityName = null }) {
    return addDoc(collection(db, ADMIN_ACTIVITY), {
      type,
      message,
      entityType,
      entityId,
      entityName,
      adminUid: auth.currentUser?.uid ?? null,
      adminEmail: auth.currentUser?.email ?? null,
      timestamp: serverTimestamp(),
    });
  },

  async getRecent(count = 20) {
    const snap = await getDocs(
      query(collection(db, ADMIN_ACTIVITY), orderBy('timestamp', 'desc'), limit(count)),
    );
    return snap.docs.map(fromFirestore);
  },

  // Live counterpart of getRecent() — same query, same fromFirestore mapper,
  // pushed via onSnapshot instead of fetched once. Returns the unsubscribe function.
  subscribeToRecent(onData, { count = 20, onError } = {}) {
    const q = query(collection(db, ADMIN_ACTIVITY), orderBy('timestamp', 'desc'), limit(count));
    return onSnapshot(q, (snap) => onData(snap.docs.map(fromFirestore)), onError);
  },
};
