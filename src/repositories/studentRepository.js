import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  updateDoc,
  writeBatch,
  serverTimestamp,
} from 'firebase/firestore';
import { db, auth } from '../firebase/config';

const STUDENTS = 'students';
const USERS = 'users';
const TUTORS = 'tutors';
const TUITION_REQUESTS = 'tuition_requests';
const APPLICATIONS = 'applications';
const ACCOUNT_HISTORY_SUB = 'account_history';

// Students have no accountStatus field in the schema today (no suspend/
// terminate concept, unlike tutors/parents) — this is an additive field this
// module introduces to back Deactivate/Reactivate, following the exact same
// convention tutors/parents already use (raw uppercase in Firestore, derived
// lowercase for the UI). Not a Firestore redesign — just a new optional field
// on an existing collection, with a safe default for docs that don't have it.
function deriveAccountStatus(raw) {
  return raw === 'INACTIVE' ? 'inactive' : 'active';
}

function deriveCategory(raw) {
  if (!raw) return 'General';
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

function deriveSubjects(data) {
  return [
    ...(data.subjects ?? []),
    ...(data.technologies ?? []),
    ...(data.languages ?? []),
  ];
}

function deriveProfileCompletion(data) {
  let score = 0;
  if (data.name) score += 20;
  if (data.dob) score += 10;
  if (data.phoneNumber || data.email) score += 15;
  if (data.address) score += 10;
  const hasSubjects =
    (data.subjects?.length ?? 0) > 0 ||
    (data.technologies?.length ?? 0) > 0 ||
    (data.languages?.length ?? 0) > 0;
  if (hasSubjects) score += 20;
  if (data.preferredMode) score += 10;
  if (data.learningGoal) score += 10;
  if (data.budget > 0) score += 5;
  return Math.min(score, 100);
}

// extras: { parentName?, activeRequest?, assignedTutorName? } — all resolved
// by the caller (getAll/getById) so this mapper stays a pure transform.
function fromFirestore(snap, extras = {}) {
  const data = snap.data();
  return {
    id: snap.id,
    platformUserId: data.platformUserId ?? snap.id,
    parentId: data.parentId ?? '',
    parentName: extras.parentName ?? '',
    name: data.name ?? '',
    gender: data.gender ?? '',
    phoneNumber: data.phoneNumber ?? '',
    whatsappNumber: data.whatsappNumber ?? '',
    email: data.email ?? '',
    address: data.address ?? '',
    studentType: data.studentType ?? '',
    category: deriveCategory(data.category),
    classLevel: data.classLevel ?? '',
    board: data.board ?? '',
    subjects: deriveSubjects(data),
    budget: data.budget ?? 0,
    preferredMode: data.preferredMode ?? '',
    guardianName: data.guardianName ?? '',
    hoursPerDay: data.hoursPerDay ?? '',
    daysPerWeek: data.daysPerWeek ?? '',
    learningGoal: data.learningGoal ?? '',
    specialRequirements: data.specialRequirements ?? '',
    dob: data.dob ?? '',
    accountStatus: deriveAccountStatus(data.accountStatus),
    statusReason: data.statusReason ?? '',
    profileCompletion: deriveProfileCompletion(data),
    activeTuitionRequest: extras.activeRequest ?? null,
    assignedTutorId: extras.activeRequest?.acceptedTutorId ?? null,
    assignedTutorName: extras.assignedTutorName ?? '',
    joinedDate: data.createdAt ? new Date(data.createdAt).toISOString() : null,
    updatedAt: data.updatedAt?.toDate?.()?.toISOString() ?? null,
    updatedBy: data.updatedBy ?? null,
  };
}

function pickActiveRequest(requests) {
  return requests.find((r) => r.status !== 'closed') ?? null;
}

export const StudentRepository = {
  // Fetches everything in parallel and merges in-memory — the same
  // "fetch once, build maps, merge" pattern familyRepository.getAll() already
  // uses for its own cross-entity counts, reused here for consistency.
  //
  // Two scans that used to be unconditional full-collection downloads are
  // trimmed here:
  // - tuition_requests: pickActiveRequest() below only ever selects a
  //   non-'closed' request, so closed (historical) requests are filtered out
  //   server-side — they can never affect the result, and the schema's status
  //   enum has exactly one other pair of values ('open'/'demo_pending_payment'),
  //   so this where() is equivalent to the old status !== 'closed' check.
  // - tutors: instead of downloading the whole collection to build a name
  //   lookup, only the tutor ids actually referenced by an active request are
  //   fetched (most students have no active request/assigned tutor at all).
  async getAll() {
    const [studentsSnap, requestsSnap, parentsSnap] = await Promise.all([
      getDocs(collection(db, STUDENTS)),
      getDocs(
        query(collection(db, TUITION_REQUESTS), where('status', 'in', ['open', 'demo_pending_payment'])),
      ),
      getDocs(query(collection(db, USERS), where('role', '==', 'parent'))),
    ]);

    const parentNameMap = {};
    parentsSnap.docs.forEach((d) => { parentNameMap[d.id] = d.data().name ?? ''; });

    const requestsByStudent = {};
    requestsSnap.docs.forEach((d) => {
      const data = d.data();
      const sid = data.studentId;
      if (!sid) return;
      (requestsByStudent[sid] ??= []).push({ id: d.id, ...data });
    });
    Object.values(requestsByStudent).forEach((list) =>
      list.sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0)),
    );

    const activeRequestByStudent = {};
    studentsSnap.docs.forEach((snap) => {
      const activeRequest = pickActiveRequest(requestsByStudent[snap.id] ?? []);
      if (activeRequest) activeRequestByStudent[snap.id] = activeRequest;
    });

    const tutorIds = [...new Set(
      Object.values(activeRequestByStudent).map((r) => r.acceptedTutorId).filter(Boolean),
    )];
    const tutorNameMap = {};
    if (tutorIds.length > 0) {
      await Promise.all(
        tutorIds.map(async (id) => {
          const tutorSnap = await getDoc(doc(db, TUTORS, id));
          tutorNameMap[id] = tutorSnap.exists() ? (tutorSnap.data().name ?? '') : '';
        }),
      );
    }

    const students = studentsSnap.docs.map((snap) => {
      const activeRequest = activeRequestByStudent[snap.id] ?? null;
      return fromFirestore(snap, {
        parentName: parentNameMap[snap.data().parentId] ?? '',
        activeRequest,
        assignedTutorName: activeRequest?.acceptedTutorId
          ? (tutorNameMap[activeRequest.acceptedTutorId] ?? '')
          : '',
      });
    });

    return students.sort((a, b) => a.name.localeCompare(b.name));
  },

  async getById(id) {
    const studentSnap = await getDoc(doc(db, STUDENTS, id));
    if (!studentSnap.exists()) return null;
    const data = studentSnap.data();

    const [userSnap, requestsSnap] = await Promise.all([
      data.parentId ? getDoc(doc(db, USERS, data.parentId)) : Promise.resolve(null),
      getDocs(query(collection(db, TUITION_REQUESTS), where('studentId', '==', id))),
    ]);

    const requests = requestsSnap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
    const activeRequest = pickActiveRequest(requests);

    let assignedTutorName = '';
    if (activeRequest?.acceptedTutorId) {
      const tutorSnap = await getDoc(doc(db, TUTORS, activeRequest.acceptedTutorId));
      assignedTutorName = tutorSnap.exists() ? (tutorSnap.data().name ?? '') : '';
    }

    return fromFirestore(studentSnap, {
      parentName: userSnap?.exists() ? (userSnap.data().name ?? '') : '',
      activeRequest,
      assignedTutorName,
    });
  },

  async getTuitionRequests(studentId) {
    const snap = await getDocs(
      query(collection(db, TUITION_REQUESTS), where('studentId', '==', studentId)),
    );
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
  },

  async getApplications(studentId) {
    const snap = await getDocs(
      query(collection(db, APPLICATIONS), where('studentId', '==', studentId)),
    );
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0))
      .slice(0, 50);
  },

  async getAccountHistory(studentId) {
    const snap = await getDocs(collection(db, STUDENTS, studentId, ACCOUNT_HISTORY_SUB));
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.timestamp?.seconds ?? 0) - (a.timestamp?.seconds ?? 0));
  },

  async updateStudent(id, fields) {
    const uid = auth.currentUser?.uid ?? null;
    await updateDoc(doc(db, STUDENTS, id), {
      ...fields,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  },

  async deactivateStudent(id, reason) {
    const uid = auth.currentUser?.uid ?? null;
    const studentRef = doc(db, STUDENTS, id);
    const historyRef = doc(collection(db, STUDENTS, id, ACCOUNT_HISTORY_SUB));
    const batch = writeBatch(db);
    batch.update(studentRef, {
      accountStatus: 'INACTIVE',
      statusReason: reason ?? '',
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
    batch.set(historyRef, {
      action: 'deactivate',
      reason: reason ?? '',
      adminUid: uid,
      timestamp: serverTimestamp(),
    });
    await batch.commit();
  },

  async reactivateStudent(id) {
    const uid = auth.currentUser?.uid ?? null;
    const studentRef = doc(db, STUDENTS, id);
    const historyRef = doc(collection(db, STUDENTS, id, ACCOUNT_HISTORY_SUB));
    const batch = writeBatch(db);
    batch.update(studentRef, {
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
};
