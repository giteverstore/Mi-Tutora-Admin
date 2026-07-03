import {
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  limit,
} from 'firebase/firestore';
import { db } from '../firebase/config';

const ADMIN_ACTIVITY = 'admin_activity';

export const AdminActivityRepository = {
  async record(activity) {
    return addDoc(collection(db, ADMIN_ACTIVITY), activity);
  },

  async getRecent(count = 20) {
    const snap = await getDocs(
      query(collection(db, ADMIN_ACTIVITY), orderBy('timestamp', 'desc'), limit(count)),
    );
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  },
};
