import { useEffect, useState } from 'react';
import { subscribeToRecentActivity } from '../services/adminActivityService';

// Real-time: pushes new activity as it's recorded, no polling/manual refresh.
export function useAdminActivity(count = 20) {
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    const unsubscribe = subscribeToRecentActivity(
      (data) => {
        if (cancelled) return;
        setActivity(data);
        setLoading(false);
      },
      {
        count,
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
  }, [count]);

  return { activity, loading, error };
}
