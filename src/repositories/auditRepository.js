import {
  collection,
  query,
  orderBy,
  limit,
  startAfter,
  where,
  getDocs,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../firebase/config';

// Reuses the existing admin_activity collection (the "administrative history"
// log already written by every admin action — see adminActivityRepository.js).
// The Audit & Compliance Center is a read-only view over this same collection;
// it introduces no new Firestore collection and no new writes.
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

export const AuditRepository = {
  // Cursor-paginated read of admin_activity, newest first. Only a timestamp
  // range is applied server-side (same field as orderBy, so no composite
  // Firestore index is required — we don't redesign Firestore for this).
  // All other filters (admin/entity type/action/severity/keyword) are applied
  // client-side by AuditService against already-fetched pages.
  async getPage({ pageSize = 25, cursor = null, startDate = null, endDate = null } = {}) {
    const constraints = [orderBy('timestamp', 'desc')];
    // Inclusive of the full start/end calendar day (local time), not just midnight.
    if (startDate) constraints.push(where('timestamp', '>=', Timestamp.fromDate(new Date(`${startDate}T00:00:00.000`))));
    if (endDate) constraints.push(where('timestamp', '<=', Timestamp.fromDate(new Date(`${endDate}T23:59:59.999`))));
    if (cursor) constraints.push(startAfter(cursor));
    constraints.push(limit(pageSize));

    const snap = await getDocs(query(collection(db, ADMIN_ACTIVITY), ...constraints));
    return {
      records: snap.docs.map(fromFirestore),
      cursor: snap.docs.length > 0 ? snap.docs[snap.docs.length - 1] : null,
      hasMore: snap.docs.length === pageSize,
    };
  },
};
