import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../firebase/config';

const RATINGS_COL = 'ratings';

function fromFirestore(snap) {
  const data = snap.data();
  return {
    id: snap.id,
    applicationId: data.applicationId ?? '',
    direction: data.direction ?? '',
    raterId: data.raterId ?? '',
    raterRole: data.raterRole ?? '',
    targetId: data.targetId ?? '',
    tutorId: data.tutorId ?? '',
    parentId: data.parentId ?? '',
    stars: data.stars ?? 0,
    review: data.review ?? '',
    createdAt: data.createdAt ? new Date(data.createdAt).toISOString() : null,
    canEdit: data.canEdit ?? true,
  };
}

export const RatingsRepository = {
  async getRatingsForTutor(tutorId) {
    const q = query(collection(db, RATINGS_COL), where('tutorId', '==', tutorId));
    const snap = await getDocs(q);
    const all = snap.docs.map(fromFirestore);
    // Only parent-to-tutor direction; sort newest first client-side
    return all
      .filter((r) => r.direction === 'parent_to_tutor')
      .sort((a, b) => new Date(b.createdAt ?? 0) - new Date(a.createdAt ?? 0));
  },
};
