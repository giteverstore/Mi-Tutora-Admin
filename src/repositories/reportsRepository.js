import {
  collection,
  doc,
  documentId,
  query,
  orderBy,
  where,
  getDocs,
  writeBatch,
  serverTimestamp,
  limit,
  onSnapshot,
} from 'firebase/firestore';
import { ref, getDownloadURL } from 'firebase/storage';
import { db, auth, storage } from '../firebase/config';

const REPORTS_COL = 'reports';
const USERS_COL = 'users';
const HISTORY_SUB = 'history';
const OPEN_REPORT_STATUSES = ['SUBMITTED', 'UNDER_REVIEW'];
const PRIORITY_ORDER = { critical: 0, high: 1, medium: 2, low: 3 };

function deriveStatus(firestoreStatus) {
  switch (firestoreStatus) {
    case 'SUBMITTED': return 'pending';
    case 'UNDER_REVIEW': return 'under_review';
    case 'APPROVED': return 'resolved';
    case 'REJECTED': return 'rejected';
    case 'DISMISSED': return 'dismissed';
    case 'ESCALATED': return 'escalated';
    case 'OPEN': return 'open';
    default: return 'pending';
  }
}

function derivePriority(category) {
  if (!category) return 'low';
  const lower = category.toLowerCase();
  if (lower.includes('safety')) return 'critical';
  if (lower.includes('fake') || lower.includes('duplicate')) return 'high';
  if (lower.includes('unreachable') || lower.includes('incorrect') || lower.includes('attend')) return 'medium';
  return 'low';
}

function deriveRefundStatusLabel(refundStatus) {
  switch (refundStatus) {
    case 'none': return 'Not Applicable';
    case 'requested': return 'Requested';
    case 'approved': return 'Approved';
    case 'rejected': return 'Rejected';
    case 'completed': return 'Completed';
    default: return 'Not Applicable';
  }
}

function fromFirestore(snap) {
  const data = snap.data();
  const createdAt = data.createdAt ? new Date(data.createdAt).toISOString() : new Date().toISOString();
  const status = deriveStatus(data.status);
  const priority = derivePriority(data.category);

  return {
    id: snap.id,
    trackingId: data.trackingId ?? snap.id,
    applicationId: data.applicationId ?? '',
    tuitionRequestId: data.tuitionRequestId ?? '',
    reporterId: data.reporterId ?? '',
    reporterRole: data.reporterRole ?? 'tutor',
    targetId: data.targetId ?? '',
    targetRole: data.targetRole ?? 'parent',
    tutorId: data.tutorId ?? '',
    parentId: data.parentId ?? '',
    studentId: data.studentId ?? '',
    tutorName: '',   // resolved separately by resolveNames()
    parentName: '',  // resolved separately by resolveNames()
    category: data.category ?? 'Other',
    description: data.description ?? '',
    status,
    priority,
    refundStatus: data.refundStatus ?? 'none',
    adminNotes: data.adminNotes ?? '',
    resolution: data.resolution ?? '',
    refundAmount: data.refundAmount ?? 0,
    resolvedAt: data.resolvedAt ? new Date(data.resolvedAt).toISOString() : null,
    assignedTo: data.assignedTo ?? null,
    assignedAt: data.assignedAt ? new Date(data.assignedAt).toISOString() : null,
    updatedBy: data.updatedBy ?? null,
    submittedDate: createdAt,
    createdAt,
    updatedAt: data.updatedAt ? new Date(data.updatedAt).toISOString() : null,
    evidence: [],
    refund: {
      amount: data.refundAmount ?? 0,
      status: deriveRefundStatusLabel(data.refundStatus ?? 'none'),
    },
    timeline: [
      {
        id: `${snap.id}-submitted`,
        stage: 'submitted',
        label: 'Submitted',
        date: createdAt,
        reason: null,
      },
    ],
    notes: [],
  };
}

const ID_IN_CHUNK_SIZE = 30; // Firestore's `in` operator max comparison values

function chunk(items, size) {
  const chunks = [];
  for (let i = 0; i < items.length; i += size) chunks.push(items.slice(i, i + size));
  return chunks;
}

// Batch-fetch display names from the users collection for unique tutor/parent
// UIDs — one where(documentId(), 'in', ids) query per 30 ids instead of one
// getDoc() round trip per id, cutting request count roughly 30x for a queue
// with many distinct reporters/targets.
async function resolveNames(reports) {
  const tutorIds = [...new Set(reports.map((r) => r.tutorId).filter(Boolean))];
  const parentIds = [...new Set(reports.map((r) => r.parentId).filter(Boolean))];
  const allIds = [...new Set([...tutorIds, ...parentIds])];

  if (allIds.length === 0) return reports;

  const nameMap = {};
  await Promise.all(
    chunk(allIds, ID_IN_CHUNK_SIZE).map(async (ids) => {
      try {
        const snap = await getDocs(query(collection(db, USERS_COL), where(documentId(), 'in', ids)));
        snap.docs.forEach((d) => { nameMap[d.id] = d.data().name ?? ''; });
      } catch {
        ids.forEach((uid) => { nameMap[uid] = ''; });
      }
    }),
  );

  return reports.map((r) => ({
    ...r,
    tutorName: nameMap[r.tutorId] ?? '',
    parentName: nameMap[r.parentId] ?? '',
  }));
}

const ACTION_STAGE_MAP = {
  assign_to_me: 'under_review',
  mark_in_progress: 'under_review',
  resolve: 'resolved',
  reject: 'rejected',
  escalate: 'escalated',
};

const ACTION_LABEL_MAP = {
  assign_to_me: 'Assigned to Admin',
  mark_in_progress: 'Marked In Progress',
  resolve: 'Resolved',
  reject: 'Rejected',
  escalate: 'Escalated',
};

export const ReportsRepository = {
  async getQueue() {
    const q = query(collection(db, REPORTS_COL), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    const reports = snap.docs.map(fromFirestore);
    return resolveNames(reports);
  },

  // Live counterpart of the dashboard's open-reports sample — same filter/limit
  // and priority sort as before, pushed via onSnapshot. Reuses fromFirestore;
  // skips resolveNames() since the dashboard panel doesn't display tutor/parent names.
  subscribeToOpenReports(onData, { limitCount = 6, onError } = {}) {
    const q = query(
      collection(db, REPORTS_COL),
      where('status', 'in', OPEN_REPORT_STATUSES),
      limit(limitCount),
    );
    return onSnapshot(
      q,
      (snap) => {
        const reports = snap.docs
          .map(fromFirestore)
          .sort((a, b) => (PRIORITY_ORDER[a.priority] ?? 3) - (PRIORITY_ORDER[b.priority] ?? 3));
        onData(reports);
      },
      onError,
    );
  },

  async getHistory(reportId) {
    const q = query(
      collection(db, REPORTS_COL, reportId, HISTORY_SUB),
      orderBy('timestamp', 'asc'),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      const date = data.timestamp?.toDate?.()?.toISOString() ?? new Date().toISOString();
      return {
        id: d.id,
        stage: ACTION_STAGE_MAP[data.action] ?? 'under_review',
        label: ACTION_LABEL_MAP[data.action] ?? data.action,
        date,
        reason: data.reason || null,
        adminUid: data.adminUid ?? null,
      };
    });
  },

  async assignToMe(reportId) {
    const uid = auth.currentUser?.uid ?? null;
    const reportRef = doc(db, REPORTS_COL, reportId);
    const historyRef = doc(collection(db, REPORTS_COL, reportId, HISTORY_SUB));
    const batch = writeBatch(db);

    batch.update(reportRef, {
      status: 'UNDER_REVIEW',
      assignedTo: uid,
      assignedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
    batch.set(historyRef, {
      action: 'assign_to_me',
      reason: '',
      adminUid: uid,
      timestamp: serverTimestamp(),
    });

    await batch.commit();
    return uid;
  },

  async markInProgress(reportId) {
    const uid = auth.currentUser?.uid ?? null;
    const reportRef = doc(db, REPORTS_COL, reportId);
    const historyRef = doc(collection(db, REPORTS_COL, reportId, HISTORY_SUB));
    const batch = writeBatch(db);

    batch.update(reportRef, {
      status: 'UNDER_REVIEW',
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
    batch.set(historyRef, {
      action: 'mark_in_progress',
      reason: '',
      adminUid: uid,
      timestamp: serverTimestamp(),
    });

    await batch.commit();
  },

  async resolveReport(reportId, resolutionNotes) {
    const uid = auth.currentUser?.uid ?? null;
    const reportRef = doc(db, REPORTS_COL, reportId);
    const historyRef = doc(collection(db, REPORTS_COL, reportId, HISTORY_SUB));
    const batch = writeBatch(db);

    batch.update(reportRef, {
      status: 'APPROVED',
      adminNotes: resolutionNotes,
      resolvedAt: Date.now(),
      resolvedBy: uid,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
    batch.set(historyRef, {
      action: 'resolve',
      reason: resolutionNotes,
      adminUid: uid,
      timestamp: serverTimestamp(),
    });

    await batch.commit();
  },

  async rejectReport(reportId, reason) {
    const uid = auth.currentUser?.uid ?? null;
    const reportRef = doc(db, REPORTS_COL, reportId);
    const historyRef = doc(collection(db, REPORTS_COL, reportId, HISTORY_SUB));
    const batch = writeBatch(db);

    batch.update(reportRef, {
      status: 'REJECTED',
      adminNotes: reason,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
    batch.set(historyRef, {
      action: 'reject',
      reason,
      adminUid: uid,
      timestamp: serverTimestamp(),
    });

    await batch.commit();
  },

  async escalateReport(reportId, reason) {
    const uid = auth.currentUser?.uid ?? null;
    const reportRef = doc(db, REPORTS_COL, reportId);
    const historyRef = doc(collection(db, REPORTS_COL, reportId, HISTORY_SUB));
    const batch = writeBatch(db);

    batch.update(reportRef, {
      status: 'ESCALATED',
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
    batch.set(historyRef, {
      action: 'escalate',
      reason: reason ?? '',
      adminUid: uid,
      timestamp: serverTimestamp(),
    });

    await batch.commit();
  },

  async getByTutorId(tutorId) {
    const q = query(collection(db, REPORTS_COL), where('tutorId', '==', tutorId));
    const snap = await getDocs(q);
    const reports = snap.docs.map(fromFirestore);
    return reports.sort((a, b) => new Date(b.createdAt ?? 0) - new Date(a.createdAt ?? 0));
  },

  async getByStudentId(studentId) {
    const q = query(collection(db, REPORTS_COL), where('studentId', '==', studentId));
    const snap = await getDocs(q);
    const reports = snap.docs.map(fromFirestore);
    return reports.sort((a, b) => new Date(b.createdAt ?? 0) - new Date(a.createdAt ?? 0));
  },

  async getEvidenceUrl(storagePath) {
    const storageRef = ref(storage, storagePath);
    return await getDownloadURL(storageRef);
  },
};
