import { useState, useEffect, useCallback } from 'react';
import { getDashboardData } from '../services/dashboardService';

const REFRESH_INTERVAL_MS = 60_000;

export function useDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const result = await getDashboardData();
      setData(result);
      setLastUpdated(new Date().toISOString());
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load(false);
  }, [load]);

  // Auto-refresh every 60 seconds (only after initial load succeeds)
  useEffect(() => {
    if (!lastUpdated) return;
    const id = setInterval(() => load(true), REFRESH_INTERVAL_MS);
    return () => clearInterval(id);
  }, [lastUpdated, load]);

  const refresh = useCallback(() => load(true), [load]);

  return { data, loading, error, lastUpdated, refreshing, refresh };
}
