import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  getAnalyticsSnapshot,
  computeOverview,
  computeGrowth,
  computeStudentTrend,
  computeCategoryDistribution,
  computeClassDistribution,
  computeBoardDistribution,
  computeTutorAnalytics,
  computeRequestAnalytics,
  computeReportAnalytics,
  getCityOptions,
  CATEGORY_OPTIONS,
} from '../services/analyticsService';

const ALL_VALUE = 'all';
const INITIAL_FILTERS = { startDate: '', endDate: '', category: ALL_VALUE, city: ALL_VALUE };

export default function useAnalytics() {
  const [raw, setRaw] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState(INITIAL_FILTERS);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    getAnalyticsSnapshot()
      .then((data) => {
        if (!cancelled) { setRaw(data); setLoading(false); }
      })
      .catch((err) => {
        if (!cancelled) { setError(err); setLoading(false); }
      });
    return () => { cancelled = true; };
  }, []);

  const setFilter = useCallback((key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const clearFilters = useCallback(() => setFilters(INITIAL_FILTERS), []);

  const overview = useMemo(() => (raw ? computeOverview(raw) : null), [raw]);
  const growth = useMemo(() => (raw ? computeGrowth(raw) : null), [raw]);
  const studentTrend = useMemo(() => (raw ? computeStudentTrend(raw) : []), [raw]);
  const categoryDistribution = useMemo(
    () => (raw ? computeCategoryDistribution(raw, filters) : null),
    [raw, filters],
  );
  const classDistribution = useMemo(
    () => (raw ? computeClassDistribution(raw, filters) : []),
    [raw, filters],
  );
  const boardDistribution = useMemo(
    () => (raw ? computeBoardDistribution(raw, filters) : []),
    [raw, filters],
  );
  const tutorAnalytics = useMemo(
    () => (raw ? computeTutorAnalytics(raw, filters) : null),
    [raw, filters],
  );
  const requestAnalytics = useMemo(
    () => (raw ? computeRequestAnalytics(raw, filters) : null),
    [raw, filters],
  );
  const reportAnalytics = useMemo(
    () => (raw ? computeReportAnalytics(raw, filters) : null),
    [raw, filters],
  );
  const cityOptions = useMemo(() => (raw ? getCityOptions(raw) : []), [raw]);

  return {
    loading,
    error,
    filters,
    setFilter,
    clearFilters,
    overview,
    growth,
    studentTrend,
    categoryDistribution,
    classDistribution,
    boardDistribution,
    tutorAnalytics,
    requestAnalytics,
    reportAnalytics,
    cityOptions,
    categoryOptions: CATEGORY_OPTIONS,
  };
}
