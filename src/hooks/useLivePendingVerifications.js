import { useEffect, useState } from 'react';
import { subscribeToPendingQueue } from '../services/verificationService';

// Real-time sample of pending verifications for the dashboard's Operations Health
// panel. No polling — Firestore pushes updates as tutors submit/get reviewed.
export function useLivePendingVerifications(limitCount = 6) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    const unsubscribe = subscribeToPendingQueue(
      (data) => {
        if (cancelled) return;
        setItems(data);
        setLoading(false);
      },
      {
        limitCount,
        onError: (err) => {
          if (cancelled) return;
          setError(err);
          setLoading(false);
        },
      },
    );

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [limitCount]);

  return { items, loading, error };
}
