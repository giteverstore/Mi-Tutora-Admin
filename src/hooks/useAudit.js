import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getAuditPage, filterAuditRecords } from '../services/auditService';

const PAGE_SIZE = 25;
const ALL_VALUE = 'all';

const INITIAL_FILTERS = {
  startDate: '',
  endDate: '',
  admin: ALL_VALUE,
  entityType: ALL_VALUE,
  actionType: ALL_VALUE,
  severity: ALL_VALUE,
  keyword: '',
};

// Loads the admin_activity log for the Audit & Compliance Center. Fetches are
// paginated (see AuditRepository.getPage) rather than pulling the entire
// history at once. Only startDate/endDate trigger a refetch from Firestore;
// the remaining filters (admin/entityType/actionType/severity/keyword) are
// applied client-side to whatever pages are already loaded, and pull in
// additional pages on demand as the admin pages forward — see loadUntilPage.
//
// Refs (recordsRef/hasMoreRef/cursorRef) hold the live values so async loops
// like loadUntilPage always see up-to-date state instead of a stale closure
// captured at the start of the loop; the matching useState pair only exists
// to trigger re-renders.
export function useAudit() {
  const [records, setRecordsState] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [hasMore, setHasMoreState] = useState(true);
  const [filters, setFilters] = useState(INITIAL_FILTERS);

  const recordsRef = useRef([]);
  const hasMoreRef = useRef(true);
  const loadingMoreRef = useRef(false);
  const cursorRef = useRef(null);
  const requestIdRef = useRef(0);

  const setRecords = useCallback((next) => {
    recordsRef.current = next;
    setRecordsState(next);
  }, []);

  const setHasMore = useCallback((next) => {
    hasMoreRef.current = next;
    setHasMoreState(next);
  }, []);

  const loadInitial = useCallback((dateRange) => {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError(null);
    cursorRef.current = null;

    getAuditPage({ pageSize: PAGE_SIZE, cursor: null, ...dateRange })
      .then(({ records: page, cursor, hasMore: more }) => {
        if (requestId !== requestIdRef.current) return;
        setRecords(page);
        cursorRef.current = cursor;
        setHasMore(more);
        setLoading(false);
      })
      .catch((err) => {
        if (requestId !== requestIdRef.current) return;
        setError(err);
        setLoading(false);
      });
  }, [setRecords, setHasMore]);

  // Refetch from scratch whenever the server-side date range changes.
  useEffect(() => {
    loadInitial({ startDate: filters.startDate || null, endDate: filters.endDate || null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.startDate, filters.endDate, loadInitial]);

  const loadMore = useCallback(async () => {
    if (!hasMoreRef.current || loadingMoreRef.current) return;
    const requestId = requestIdRef.current;
    loadingMoreRef.current = true;
    setLoadingMore(true);
    try {
      const { records: page, cursor, hasMore: more } = await getAuditPage({
        pageSize: PAGE_SIZE,
        cursor: cursorRef.current,
        startDate: filters.startDate || null,
        endDate: filters.endDate || null,
      });
      if (requestId !== requestIdRef.current) return;
      setRecords([...recordsRef.current, ...page]);
      cursorRef.current = cursor;
      setHasMore(more);
    } catch (err) {
      if (requestId === requestIdRef.current) setError(err);
    } finally {
      loadingMoreRef.current = false;
      if (requestId === requestIdRef.current) setLoadingMore(false);
    }
  }, [filters.startDate, filters.endDate, setRecords, setHasMore]);

  const clientFilters = useMemo(
    () => ({
      admin: filters.admin === ALL_VALUE ? null : filters.admin,
      entityType: filters.entityType === ALL_VALUE ? null : filters.entityType,
      actionType: filters.actionType === ALL_VALUE ? null : filters.actionType,
      severity: filters.severity === ALL_VALUE ? null : filters.severity,
      keyword: filters.keyword,
    }),
    [filters.admin, filters.entityType, filters.actionType, filters.severity, filters.keyword],
  );
  const clientFiltersRef = useRef(clientFilters);
  clientFiltersRef.current = clientFilters;

  const filteredRecords = useMemo(
    () => filterAuditRecords(records, clientFilters),
    [records, clientFilters],
  );

  // Options are derived from whatever has been loaded so far, not a separate
  // full-collection scan — grows as more pages load, consistent with never
  // reading the complete audit history up front.
  const adminOptions = useMemo(() => {
    const emails = new Set(records.map((r) => r.adminEmail).filter(Boolean));
    return Array.from(emails).sort();
  }, [records]);

  // Adapter for EntityTable's page-number pagination on top of cursor-based
  // Firestore fetches: keeps requesting further raw pages until either the
  // filtered set covers the requested page, or the underlying log is exhausted.
  const loadUntilPage = useCallback(
    async (pageIndex, rowsPerPage) => {
      const needed = (pageIndex + 1) * rowsPerPage;
      while (
        filterAuditRecords(recordsRef.current, clientFiltersRef.current).length < needed &&
        hasMoreRef.current
      ) {
        // eslint-disable-next-line no-await-in-loop
        await loadMore();
      }
    },
    [loadMore],
  );

  const setFilter = useCallback((key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const clearFilters = useCallback(() => setFilters(INITIAL_FILTERS), []);

  return {
    records: filteredRecords,
    totalLoaded: records.length,
    loading,
    loadingMore,
    error,
    hasMore,
    filters,
    setFilter,
    clearFilters,
    adminOptions,
    loadMore,
    loadUntilPage,
  };
}

export default useAudit;
