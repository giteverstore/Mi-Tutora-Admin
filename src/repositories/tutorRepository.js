import {
  collection,
  doc,
  getDoc,
  getDocs,
  writeBatch,
  serverTimestamp,
} from 'firebase/firestore';
import { db, auth } from '../firebase/config';

const TUTORS = 'tutors';
const ACCOUNT_HISTORY_SUB = 'account_history';

const DOCUMENT_META = {
  PAN_CARD:            { name: 'PAN Card',            type: 'Identity Proof' },
  DEGREE_CERTIFICATE:  { name: 'Degree Certificate',  type: 'Qualification' },
  DIPLOMA_CERTIFICATE: { name: 'Diploma Certificate', type: 'Qualification' },
  MASTERS_CERTIFICATE: { name: 'Masters Certificate', type: 'Qualification' },
  PHD_CERTIFICATE:     { name: 'PhD Certificate',     type: 'Qualification' },
  TENTH_MARKS_CARD:    { name: '10th Marks Card',     type: 'Academic' },
  TWELFTH_MARKS_CARD:  { name: '12th Marks Card',     type: 'Academic' },
};

function deriveVerificationStatus(raw) {
  switch (raw) {
    case 'PENDING':   return 'pending';
    case 'APPROVED':  return 'approved';
    case 'REJECTED':  return 'rejected';
    default:          return 'not_submitted';
  }
}

function deriveAccountStatus(raw) {
  switch (raw) {
    case 'SUSPENDED':  return 'suspended';
    case 'TERMINATED': return 'terminated';
    default:           return 'active';
  }
}

function deriveCategory(raw) {
  if (!raw) return '';
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

function deriveSubjects(data) {
  return [
    ...(data.subjects ?? []),
    ...(data.technologies ?? []),
    ...(data.languagesTaught ?? []),
  ];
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

function parseExperienceYears(experience) {
  if (!experience) return 0;
  const match = String(experience).match(/\d+/);
  return match ? parseInt(match[0], 10) : 0;
}

function deriveDocuments(documentsMap, verStatus) {
  return Object.entries(DOCUMENT_META).map(([key, meta]) => {
    const entry = documentsMap?.[key];
    if (!entry?.isUploaded) {
      return {
        id: key,
        name: meta.name,
        type: meta.type,
        status: 'not_submitted',
        uploadedAt: null,
        storagePath: null,
        fileName: null,
      };
    }
    let docStatus = 'pending';
    if (verStatus === 'approved') docStatus = 'verified';
    if ((verStatus === 'rejected') && key === 'PAN_CARD') docStatus = 'rejected';
    return {
      id: key,
      name: meta.name,
      type: meta.type,
      status: docStatus,
      uploadedAt: entry.uploadedAt ? new Date(entry.uploadedAt).toISOString() : null,
      storagePath: entry.storagePath ?? null,
      fileName: entry.fileName ?? null,
    };
  });
}

function fromFirestore(snap) {
  const data = snap.data();
  const verificationStatus = deriveVerificationStatus(data.verificationStatus);

  return {
    id: snap.id,
    platformUserId: data.platformUserId ?? snap.id,
    name: data.name ?? '',
    email: data.email ?? '',
    phone: data.phone ?? '',
    gender: data.gender ?? '',
    category: deriveCategory(data.category),
    verificationStatus,
    reviewAction: data.reviewAction ?? null,
    accountStatus: deriveAccountStatus(data.accountStatus),
    tier: data.tier ?? 'FREE',
    rating: data.averageRating ?? data.rating ?? 0,
    totalRatings: data.totalRatings ?? 0,
    profileCompletion: deriveProfileCompletion(data),
    qualification: data.qualification ?? '',
    experience: data.experience ?? '',
    experienceYears: parseExperienceYears(data.experience),
    subjects: deriveSubjects(data),
    knownLanguages: data.knownLanguages ?? [],
    bio: data.teachingApproach ?? '',
    mode: data.mode ?? '',
    city: data.city ?? '',
    area: data.area ?? '',
    address: data.address ?? '',
    feeRange: data.feeRange ?? '',
    preferredLocations: data.preferredLocations ?? '',
    hasProfile: data.hasProfile ?? false,
    adminNotes: data.adminNotes ?? '',
    statusReason: data.statusReason ?? '',
    verifiedAt: data.verifiedAt ? new Date(data.verifiedAt).toISOString() : null,
    panRejectionReason: data.panRejectionReason ?? '',
    joinedDate: data.profileCompletedAt ? new Date(data.profileCompletedAt).toISOString() : null,
    documents: deriveDocuments(data.documents, verificationStatus),
    updatedAt: data.updatedAt?.toDate?.()?.toISOString() ?? null,
    updatedBy: data.updatedBy ?? null,
    studentsCount: null,
    reportsCount: null,
  };
}

export const TutorRepository = {
  async getById(tutorId) {
    const snap = await getDoc(doc(db, TUTORS, tutorId));
    if (!snap.exists()) return null;
    return fromFirestore(snap);
  },

  async getAll() {
    const snap = await getDocs(collection(db, TUTORS));
    const tutors = snap.docs.map(fromFirestore);
    return tutors.sort((a, b) => a.name.localeCompare(b.name));
  },

  async suspendTutor(tutorId, reason) {
    const uid = auth.currentUser?.uid ?? null;
    const tutorRef = doc(db, TUTORS, tutorId);
    const historyRef = doc(collection(db, TUTORS, tutorId, ACCOUNT_HISTORY_SUB));
    const batch = writeBatch(db);
    batch.update(tutorRef, {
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

  async reactivateTutor(tutorId) {
    const uid = auth.currentUser?.uid ?? null;
    const tutorRef = doc(db, TUTORS, tutorId);
    const historyRef = doc(collection(db, TUTORS, tutorId, ACCOUNT_HISTORY_SUB));
    const batch = writeBatch(db);
    batch.update(tutorRef, {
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

  async terminateTutor(tutorId) {
    const uid = auth.currentUser?.uid ?? null;
    const tutorRef = doc(db, TUTORS, tutorId);
    const historyRef = doc(collection(db, TUTORS, tutorId, ACCOUNT_HISTORY_SUB));
    const batch = writeBatch(db);
    batch.update(tutorRef, {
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

  async resetVerification(tutorId) {
    const uid = auth.currentUser?.uid ?? null;
    const tutorRef = doc(db, TUTORS, tutorId);
    const historyRef = doc(collection(db, TUTORS, tutorId, ACCOUNT_HISTORY_SUB));
    const batch = writeBatch(db);
    batch.update(tutorRef, {
      verificationStatus: 'NOT_SUBMITTED',
      reviewAction: null,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
    batch.set(historyRef, {
      action: 'reset_verification',
      reason: '',
      adminUid: uid,
      timestamp: serverTimestamp(),
    });
    await batch.commit();
  },
};
