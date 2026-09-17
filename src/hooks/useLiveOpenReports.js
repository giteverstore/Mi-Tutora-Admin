import { useEffect, useState } from 'react';
import { subscribeToOpenReports } from '../services/reportService';

// Real-time sample of open (SUBMITTED/UNDER_REVIEW) reports, priority-sorted.
// Feeds both the Operations Health "Open Reports" panel and the Executive
// Alerts critical/high-priority signal from a single shared subscription —
// no polling, no duplicate listeners.
export function useLiveOpenReports(limitCount = 6) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    const unsubscribe = subscribeToOpenReports(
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
