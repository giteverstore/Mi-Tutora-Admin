import { collection, getCountFromServer, getDocs } from 'firebase/firestore';
import { db } from '../firebase/config';

const TUTORS = 'tutors';
const PARENTS = 'parents';
const STUDENTS = 'students';
const TUITION_REQUESTS = 'tuition_requests';
const APPLICATIONS = 'applications';
const REPORTS = 'reports';

function pick(snap, fields) {
  return snap.docs.map((d) => {
    const data = d.data();
    const out = { id: d.id };
    fields.forEach((field) => { out[field] = data[field]; });
    return out;
  });
}

export const AnalyticsRepository = {
  // Fetches only the fields each dashboard section needs from every source
  // collection, once, in parallel. Every downstream metric (Overview/Growth/
  // Categories/Class/Board/Tutor/Request/Report) is then derived in-memory by
  // the service layer, so changing a filter never triggers a refetch.
  async getSnapshot() {
    // totalFamilies is the only thing ever read off the parents collection
    // here — a getCountFromServer() gets that number without downloading a
    // single parent document.
    const [tutorsSnap, familiesCountSnap, studentsSnap, requestsSnap, applicationsSnap, reportsSnap] =
      await Promise.all([
        getDocs(collection(db, TUTORS)),
        getCountFromServer(collection(db, PARENTS)),
        getDocs(collection(db, STUDENTS)),
        getDocs(collection(db, TUITION_REQUESTS)),
        getDocs(collection(db, APPLICATIONS)),
        getDocs(collection(db, REPORTS)),
      ]);

    return {
      tutors: pick(tutorsSnap, [
        'category', 'verificationStatus', 'averageRating', 'rating', 'totalRatings', 'experience', 'city', 'profileCompletedAt',
      ]),
      totalFamilies: familiesCountSnap.data().count,
      students: pick(studentsSnap, ['category', 'classLevel', 'board', 'createdAt']),
      requests: pick(requestsSnap, ['status', 'category', 'city', 'createdAt']),
      applications: pick(applicationsSnap, ['status', 'createdAt']),
      reports: pick(reportsSnap, ['status', 'category', 'createdAt']),
    };
  },
};
