import {
  collection,
  doc,
  getDocs,
  writeBatch,
  serverTimestamp,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
} from 'firebase/firestore';
import { ref, getDownloadURL } from 'firebase/storage';
import { db, auth, storage } from '../firebase/config';

const TUTORS = 'tutors';
const HISTORY_SUB = 'verification_history';

// Document type metadata. Keys match TutorDocumentType constants in the Android app.
const DOCUMENT_META = {
  PAN_CARD:            { name: 'PAN Card',            type: 'Identity Proof', required: true },
  DEGREE_CERTIFICATE:  { name: 'Degree Certificate',  type: 'Qualification',  required: true },
  DIPLOMA_CERTIFICATE: { name: 'Diploma Certificate', type: 'Qualification',  required: false },
  MASTERS_CERTIFICATE: { name: 'Masters Certificate', type: 'Qualification',  required: false },
  PHD_CERTIFICATE:     { name: 'PhD Certificate',     type: 'Qualification',  required: false },
  TENTH_MARKS_CARD:    { name: '10th Marks Card',     type: 'Academic',       required: false },
  TWELFTH_MARKS_CARD:  { name: '12th Marks Card',     type: 'Academic',       required: false },
};

// Uses reviewAction field (APPROVED / REJECTED / REUPLOAD) as the primary status signal.
// Falls back to [RE_UPLOAD] prefix parsing for documents written before this field was introduced.
function deriveStatus(verificationStatus, panRejectionReason, reviewAction) {
  if (reviewAction === 'APPROVED') return 'approved';
  if (reviewAction === 'REUPLOAD') return 'needs_reupload';
  if (reviewAction === 'REJECTED') return 'rejected';
  // Legacy fallback: parse [RE_UPLOAD] prefix
  if (verificationStatus === 'PENDING') return 'pending';
  if (verificationStatus === 'APPROVED') return 'approved';
  if (verificationStatus === 'REJECTED') {
    return (panRejectionReason ?? '').startsWith('[RE_UPLOAD]') ? 'needs_reupload' : 'rejected';
  }
  return 'pending';
}

function derivePanStatus(documentsMap, domainStatus) {
  const pan = documentsMap?.PAN_CARD;
  if (!pan?.isUploaded) return 'not_submitted';
  if (domainStatus === 'approved') return 'verified';
  if (domainStatus === 'rejected' || domainStatus === 'needs_reupload') return 'rejected';
  return 'pending';
}

function deriveDocuments(documentsMap, domainStatus) {
  return Object.entries(DOCUMENT_META).map(([key, meta]) => {
    const entry = documentsMap?.[key];
    if (!entry?.isUploaded) {
      return {
        id: key,
        key,
        name: meta.name,
        type: meta.type,
        required: meta.required,
        status: 'not_submitted',
        uploadedAt: null,
        storagePath: null,
        fileName: null,
      };
    }
    let docStatus = 'pending';
    if (domainStatus === 'approved') docStatus = 'verified';
    if ((domainStatus === 'rejected' || domainStatus === 'needs_reupload') && key === 'PAN_CARD') {
      docStatus = 'rejected';
    }
    return {
      id: key,
      key,
      name: meta.name,
      type: meta.type,
      required: meta.required,
      status: docStatus,
      uploadedAt: entry.uploadedAt ? new Date(entry.uploadedAt).toISOString() : null,
      storagePath: entry.storagePath ?? null,
      fileName: entry.fileName ?? null,
    };
  });
}

function deriveProfileCompletion(data) {
  let score = 0;
  if (data.name && data.email && data.phone) score += 30;
  else if (data.name) score += 15;
  if (data.qualification) score += 20;
  const hasSubjects =
    (data.subjects?.length ?? 0) > 0 ||
    (data.technologies?.length ?? 0) > 0 ||
    (data.languagesTaught?.length ?? 0) > 0;
  if (hasSubjects) score += 20;
  if (data.teachingApproach) score += 15;
  if (data.hasProfile) score += 15;
  return Math.min(score, 100);
}

function deriveCompletionChecklist(data) {
  return [
    { id: 'basic-info',   label: 'Basic Info (name, email, phone)',  complete: !!(data.name && data.email && data.phone) },
    { id: 'qualification',label: 'Qualification Details',            complete: !!data.qualification },
    { id: 'subjects',     label: 'Teaching Subjects & Categories',   complete: !!((data.subjects?.length ?? 0) || (data.technologies?.length ?? 0) || (data.languagesTaught?.length ?? 0)) },
    { id: 'bio',          label: 'Bio / Teaching Approach',          complete: !!data.teachingApproach },
    { id: 'profile',      label: 'Profile Form Submitted',           complete: !!data.hasProfile },
  ];
}

function deriveSubjects(data) {
  return [
    ...(data.subjects ?? []),
    ...(data.technologies ?? []),
    ...(data.languagesTaught ?? []),
  ];
}

function deriveCategory(raw) {
  if (!raw) return 'General';
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

function deriveVerificationType(documentsMap) {
  if (documentsMap?.PAN_CARD?.isUploaded) return 'Identity Verification';
  if (documentsMap?.DEGREE_CERTIFICATE?.isUploaded || documentsMap?.MASTERS_CERTIFICATE?.isUploaded) {
    return 'Qualification Verification';
  }
  return 'Identity Verification';
}

function parseExperienceYears(experience) {
  if (!experience) return 0;
  const match = String(experience).match(/\d+/);
  return match ? parseInt(match[0], 10) : 0;
}

function fromFirestore(snap) {
  const data = snap.data();
  const domainStatus = deriveStatus(data.verificationStatus, data.panRejectionReason, data.reviewAction ?? null);
  const submittedDate = data.profileCompletedAt
    ? new Date(data.profileCompletedAt).toISOString()
    : null;

  return {
    id: snap.id,
    tutorId: data.platformUserId ?? snap.id,
    tutorName: data.name ?? '',
    email: data.email ?? '',
    phone: data.phone ?? '',
    category: deriveCategory(data.category),
    qualification: data.qualification ?? '',
    verificationType: deriveVerificationType(data.documents),
    panStatus: derivePanStatus(data.documents, domainStatus),
    aadhaarStatus: 'not_submitted',
    profileCompletion: deriveProfileCompletion(data),
    status: domainStatus,
    submittedDate,
    bio: data.teachingApproach ?? '',
    subjects: deriveSubjects(data),
    experienceYears: parseExperienceYears(data.experience),
    verifiedAt: data.verifiedAt ? new Date(data.verifiedAt).toISOString() : null,
    adminNotes: data.adminNotes ?? '',
    reviewAction: data.reviewAction ?? null,
    documents: deriveDocuments(data.documents, domainStatus),
    completionChecklist: deriveCompletionChecklist(data),
    // Submitted event always first. History events are appended lazily via getHistory().
    timeline: submittedDate
      ? [{ id: `${snap.id}-submitted`, stage: 'submitted', label: 'Submitted', date: submittedDate }]
      : [],
    notes: [],
  };
}

const ACTION_TO_STAGE = {
  approve: 'approved',
  reject: 'rejected',
  request_reupload: 'needs_reupload',
};

const ACTION_TO_LABEL = {
  approve: 'Approved',
  reject: 'Rejected',
  request_reupload: 'Requested Re-upload',
};

function historyFromFirestore(snap) {
  const data = snap.data();
  const ts = data.timestamp?.toDate?.()?.toISOString() ?? null;
  return {
    id: snap.id,
    stage: ACTION_TO_STAGE[data.action] ?? data.action,
    label: ACTION_TO_LABEL[data.action] ?? data.action,
    date: ts,
    reason: data.reason ?? null,
    adminUid: data.adminUid ?? null,
  };
}

export const VerificationRepository = {
  async getQueue() {
    const q = query(
      collection(db, TUTORS),
      where('verificationStatus', 'in', ['PENDING', 'APPROVED', 'REJECTED']),
      orderBy('profileCompletedAt', 'desc'),
    );
    const snap = await getDocs(q);
    return snap.docs.map(fromFirestore);
  },

  async getHistory(tutorId) {
    const q = query(
      collection(db, TUTORS, tutorId, HISTORY_SUB),
      orderBy('timestamp', 'asc'),
    );
    const snap = await getDocs(q);
    return snap.docs.map(historyFromFirestore);
  },

  // Live counterpart of the dashboard's pending-verification sample — same
  // filter/limit as before, pushed via onSnapshot instead of fetched once.
  // Reuses fromFirestore so the shape matches the full verification queue.
  subscribeToPendingQueue(onData, { limitCount = 6, onError } = {}) {
    const q = query(
      collection(db, TUTORS),
      where('verificationStatus', '==', 'PENDING'),
      limit(limitCount),
    );
    return onSnapshot(q, (snap) => onData(snap.docs.map(fromFirestore)), onError);
  },

  async approveVerification(tutorId, adminNotes) {
    const uid = auth.currentUser?.uid ?? null;
    const tutorRef = doc(db, TUTORS, tutorId);
    const historyRef = doc(collection(db, TUTORS, tutorId, HISTORY_SUB));
    const batch = writeBatch(db);

    batch.update(tutorRef, {
      verificationStatus: 'APPROVED',
      reviewAction: 'APPROVED',
      verifiedAt: serverTimestamp(),
      panReviewedBy: uid,
      panReviewedAt: serverTimestamp(),
      adminNotes: adminNotes ?? '',
    });
    batch.set(historyRef, {
      action: 'approve',
      reason: adminNotes ?? '',
      adminUid: uid,
      timestamp: serverTimestamp(),
    });

    await batch.commit();
  },

  async rejectVerification(tutorId, reason) {
    const uid = auth.currentUser?.uid ?? null;
    const tutorRef = doc(db, TUTORS, tutorId);
    const historyRef = doc(collection(db, TUTORS, tutorId, HISTORY_SUB));
    const batch = writeBatch(db);

    batch.update(tutorRef, {
      verificationStatus: 'REJECTED',
      reviewAction: 'REJECTED',
      panRejectionReason: reason ?? '',
      panReviewedBy: uid,
      panReviewedAt: serverTimestamp(),
      adminNotes: reason ?? '',
    });
    batch.set(historyRef, {
      action: 'reject',
      reason: reason ?? '',
      adminUid: uid,
      timestamp: serverTimestamp(),
    });

    await batch.commit();
  },

  async requestReupload(tutorId, reason) {
    const uid = auth.currentUser?.uid ?? null;
    const tutorRef = doc(db, TUTORS, tutorId);
    const historyRef = doc(collection(db, TUTORS, tutorId, HISTORY_SUB));
    const batch = writeBatch(db);

    batch.update(tutorRef, {
      verificationStatus: 'REJECTED',
      reviewAction: 'REUPLOAD',
      // Legacy prefix kept for backward compat with old dashboard builds that parse [RE_UPLOAD]
      panRejectionReason: `[RE_UPLOAD] ${reason ?? ''}`.trim(),
      panReviewedBy: uid,
      panReviewedAt: serverTimestamp(),
      adminNotes: reason ?? '',
    });
    batch.set(historyRef, {
      action: 'request_reupload',
      reason: reason ?? '',
      adminUid: uid,
      timestamp: serverTimestamp(),
    });

    await batch.commit();
  },

  async getDocumentUrl(storagePath) {
    const storageRef = ref(storage, storagePath);
    return await getDownloadURL(storageRef);
  },
};
