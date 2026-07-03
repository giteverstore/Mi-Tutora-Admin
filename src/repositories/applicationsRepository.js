import { collection, getDocs, query, where, limit } from 'firebase/firestore';
import { db } from '../firebase/config';

const APPLICATIONS_COL = 'applications';

const APPLICATION_STATUS_LABEL = {
  applied: 'Applied',
  negotiating: 'Negotiating',
  payment_pending: 'Payment Pending',
  payment_completed: 'Payment Completed',
  demo_pending_payment: 'Demo Pending Payment',
  demo_booked: 'Demo Booked',
  demo_scheduled: 'Demo Scheduled',
  contact_unlocked: 'Contact Unlocked',
  demo_completed: 'Demo Completed',
  tuition_started: 'Tuition Started',
  rejected: 'Rejected',
  withdrawn: 'Withdrawn',
  expired: 'Expired',
};

function fromFirestore(snap) {
  const data = snap.data();
  const status = data.status ?? 'unknown';
  return {
    id: snap.id,
    trackingId: data.trackingId ?? snap.id,
    tutorId: data.tutorId ?? '',
    parentId: data.parentId ?? '',
    studentId: data.studentId ?? '',
    studentName: data.studentName ?? '',
    tutorName: data.tutorName ?? '',
    requestId: data.requestId ?? '',
    category: data.category ?? '',
    source: data.source ?? 'post',
    status,
    statusLabel: APPLICATION_STATUS_LABEL[status] ?? status,
    currentOffer: data.currentOffer ?? 0,
    finalPrice: data.finalPrice ?? 0,
    mode: data.mode ?? '',
    startDate: data.startDate ?? '',
    createdAt: data.createdAt ? new Date(data.createdAt).toISOString() : null,
  };
}

export const ApplicationsRepository = {
  async getByTutorId(tutorId, maxResults = 25) {
    const q = query(
      collection(db, APPLICATIONS_COL),
      where('tutorId', '==', tutorId),
      limit(maxResults),
    );
    const snap = await getDocs(q);
    const apps = snap.docs.map(fromFirestore);
    return apps.sort((a, b) => new Date(b.createdAt ?? 0) - new Date(a.createdAt ?? 0));
  },
};
