import {
  collection,
  doc,
  getDocs,
  getDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { db, auth } from '../firebase/config';

const COLLECTION = 'marketplace_pricing';

function deriveCategory(pricingKey) {
  if (pricingKey.startsWith('school_')) return 'School';
  if (pricingKey.startsWith('competitive_')) return 'Competitive';
  if (pricingKey.startsWith('programming_')) return 'Programming';
  if (pricingKey.startsWith('languages_')) return 'Languages';
  if (pricingKey.startsWith('international_')) return 'International';
  return 'General';
}

function fromFirestore(snap) {
  const data = snap.data();
  return {
    id: snap.id,
    pricingKey: snap.id,
    displayName: data.displayName ?? '',
    currentPrice: data.price ?? 0,
    currency: data.currency ?? 'INR',
    enabled: data.enabled ?? false,
    category: deriveCategory(snap.id),
    updatedAt: data.updatedAt?.toDate?.()?.toISOString() ?? null,
    updatedBy: data.updatedBy ?? null,
    monthlyVolume: 0,
    history: [],
  };
}

export const PricingRepository = {
  async getAllPricing() {
    const snap = await getDocs(collection(db, COLLECTION));
    return snap.docs.map(fromFirestore);
  },

  async getPricingById(id) {
    const snap = await getDoc(doc(db, COLLECTION, id));
    if (!snap.exists()) return null;
    return fromFirestore(snap);
  },

  async updatePrice(id, price) {
    if (!Number.isInteger(price) || price < 0) {
      throw new Error(`Invalid price: ${price}. Must be a non-negative integer.`);
    }
    const uid = auth.currentUser?.uid ?? null;
    await updateDoc(doc(db, COLLECTION, id), {
      price,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  },

  async toggleEnabled(id, enabled) {
    const uid = auth.currentUser?.uid ?? null;
    await updateDoc(doc(db, COLLECTION, id), {
      enabled,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
  },
};
