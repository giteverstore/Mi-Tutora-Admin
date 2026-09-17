import { useCallback, useEffect, useState } from 'react';
import { getSystemEvents } from '../services/systemEventsService';

// Checks run once per dashboard load (mount) — no polling. A manual refresh
// is exposed for the widget's own refresh button; future snapshot-based
// monitoring will replace this without changing the hook's return shape.
export function useSystemEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    getSystemEvents()
      .then((data) => { if (!cancelled) { setEvents(data); setLoading(false); } })
      .catch((err) => { if (!cancelled) { setError(err); setLoading(false); } });
    return () => { cancelled = true; };
  }, []);

  const refresh = useCallback(() => {
    setLoading(true);
    setError(null);
    return getSystemEvents()
      .then((data) => setEvents(data))
      .catch((err) => setError(err))
      .finally(() => setLoading(false));
  }, []);

  return { events, loading, error, refresh };
}
