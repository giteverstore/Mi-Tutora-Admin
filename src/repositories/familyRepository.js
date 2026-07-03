import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  writeBatch,
  serverTimestamp,
} from 'firebase/firestore';
import { db, auth } from '../firebase/config';

const PARENTS = 'parents';
const USERS = 'users';
const STUDENTS = 'students';
const TUITION_REQUESTS = 'tuition_requests';
const APPLICATIONS = 'applications';
const REPORTS = 'reports';
const ACCOUNT_HISTORY_SUB = 'account_history';

function deriveAccountStatus(raw) {
  switch (raw) {
    case 'SUSPENDED':  return 'suspended';
    case 'TERMINATED': return 'terminated';
    default:           return 'active';
  }
}

function deriveProfileCompletion(parentData, userData) {
  let score = 0;
  if (userData?.name)       score += 25;
  if (userData?.email)      score += 20;
  if (parentData.phone)     score += 20;
  if (parentData.city)      score += 20;
  if (parentData.occupation) score += 15;
  return Math.min(score, 100);
}

function fromFirestoreMerged(parentSnap, userData = null, counts = {}) {
  const data = parentSnap.data();
  return {
    id: parentSnap.id,
    platformUserId: data.platformUserId ?? parentSnap.id,
    name: userData?.name ?? '',
    email: userData?.email ?? '',
    phone: data.phone ?? '',
    gender: data.gender ?? '',
    occupation: data.occupation ?? '',
    area: data.area ?? '',
    city: data.city ?? '',
    hasStudent: data.hasStudent ?? false,
    accountStatus: deriveAccountStatus(data.accountStatus),
    statusReason: data.statusReason ?? '',
    averageRating: data.averageRating ?? 0,
    totalRatings: data.totalRatings ?? 0,
    profileCompletion: deriveProfileCompletion(data, userData),
    studentCount: counts.studentCount ?? 0,
    activeRequestCount: counts.activeRequestCount ?? 0,
    reportCount: counts.reportCount ?? 0,
    joinedDate: null,
    updatedAt: data.updatedAt?.toDate?.()?.toISOString() ?? null,
    updatedBy: data.updatedBy ?? null,
  };
}

export const FamilyRepository = {
  async getAll() {
    const [usersSnap, parentsSnap, studentsSnap, openRequestsSnap, reportsSnap] =
      await Promise.all([
        getDocs(query(collection(db, USERS), where('role', '==', 'parent'))),
        getDocs(collection(db, PARENTS)),
        getDocs(collection(db, STUDENTS)),
        getDocs(query(collection(db, TUITION_REQUESTS), where('status', '==', 'open'))),
        getDocs(query(collection(db, REPORTS), where('targetRole', '==', 'parent'))),
      ]);

    const userMap = {};
    usersSnap.docs.forEach((d) => { userMap[d.id] = d.data(); });

    const studentCounts = {};
    studentsSnap.docs.forEach((d) => {
      const pid = d.data().parentId;
      if (pid) studentCounts[pid] = (studentCounts[pid] ?? 0) + 1;
    });

    const requestCounts = {};
    openRequestsSnap.docs.forEach((d) => {
      const pid = d.data().parentId;
      if (pid) requestCounts[pid] = (requestCounts[pid] ?? 0) + 1;
    });

    const reportCounts = {};
    reportsSnap.docs.forEach((d) => {
      const tid = d.data().targetId;
      if (tid) reportCounts[tid] = (reportCounts[tid] ?? 0) + 1;
    });

    const families = parentsSnap.docs.map((snap) => {
      const uid = snap.id;
      return fromFirestoreMerged(snap, userMap[uid] ?? null, {
        studentCount: studentCounts[uid] ?? 0,
        activeRequestCount: requestCounts[uid] ?? 0,
        reportCount: reportCounts[uid] ?? 0,
      });
    });

    return families.sort((a, b) => a.name.localeCompare(b.name));
  },

  async getById(parentId) {
    const [parentSnap, userSnap] = await Promise.all([
      getDoc(doc(db, PARENTS, parentId)),
      getDoc(doc(db, USERS, parentId)),
    ]);
    if (!parentSnap.exists()) return null;
    const userData = userSnap.exists() ? userSnap.data() : null;
    return fromFirestoreMerged(parentSnap, userData);
  },

  async getStudents(parentId) {
    const snap = await getDocs(
      query(collection(db, STUDENTS), where('parentId', '==', parentId)),
    );
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (a.createdAt ?? 0) - (b.createdAt ?? 0));
  },

  async getTuitionRequests(parentId) {
    const snap = await getDocs(
      query(collection(db, TUITION_REQUESTS), where('parentId', '==', parentId)),
    );
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
  },

  async getApplications(parentId) {
    const snap = await getDocs(
      query(collection(db, APPLICATIONS), where('parentId', '==', parentId)),
    );
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0))
      .slice(0, 50);
  },

  async getReports(parentId) {
    const snap = await getDocs(
      query(collection(db, REPORTS), where('targetId', '==', parentId)),
    );
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
  },

  async getAccountHistory(parentId) {
    const snap = await getDocs(
      collection(db, PARENTS, parentId, ACCOUNT_HISTORY_SUB),
    );
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.timestamp?.seconds ?? 0) - (a.timestamp?.seconds ?? 0));
  },

  async suspendFamily(parentId, reason) {
    const uid = auth.currentUser?.uid ?? null;
    const parentRef = doc(db, PARENTS, parentId);
    const historyRef = doc(collection(db, PARENTS, parentId, ACCOUNT_HISTORY_SUB));
    const batch = writeBatch(db);
    batch.update(parentRef, {
      accountStatus: 'SUSPENDED',
      statusReason: reason ?? '',
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
    batch.set(historyRef, {
      action: 'suspend',
      reason: reason ?? '',
      adminUid: uid,
      timestamp: serverTimestamp(),
    });
    await batch.commit();
  },

  async reactivateFamily(parentId) {
    const uid = auth.currentUser?.uid ?? null;
    const parentRef = doc(db, PARENTS, parentId);
    const historyRef = doc(collection(db, PARENTS, parentId, ACCOUNT_HISTORY_SUB));
    const batch = writeBatch(db);
    batch.update(parentRef, {
      accountStatus: 'ACTIVE',
      statusReason: '',
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
    batch.set(historyRef, {
      action: 'reactivate',
      reason: '',
      adminUid: uid,
      timestamp: serverTimestamp(),
    });
    await batch.commit();
  },

  async terminateFamily(parentId) {
    const uid = auth.currentUser?.uid ?? null;
    const parentRef = doc(db, PARENTS, parentId);
    const historyRef = doc(collection(db, PARENTS, parentId, ACCOUNT_HISTORY_SUB));
    const batch = writeBatch(db);
    batch.update(parentRef, {
      accountStatus: 'TERMINATED',
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
    batch.set(historyRef, {
      action: 'terminate',
      reason: '',
      adminUid: uid,
      timestamp: serverTimestamp(),
    });
    await batch.commit();
  },
};
