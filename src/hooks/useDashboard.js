import { useQuery } from '@tanstack/react-query';
import { getDashboardData } from '../services/dashboardService';

const DEFAULT_REFRESH_INTERVAL_MS = 60_000;

// refreshIntervalMs: pass 0 to disable auto-refresh (manual refresh only)
export function useDashboard(refreshIntervalMs = DEFAULT_REFRESH_INTERVAL_MS) {
  const query = useQuery({
    queryKey: ['dashboard-summary'],
    queryFn: getDashboardData,
    refetchInterval: refreshIntervalMs || false,
  });

  return {
    data: query.data ?? null,
    // isLoading (v5): true only for the very first fetch, before any data
    // exists — matches the old "loading" meaning exactly, and unlike the old
    // implementation it's already false on remount if the summary is still
    // cached (e.g. navigating away and back within staleTime).
    loading: query.isLoading,
    error: query.error,
    lastUpdated: query.dataUpdatedAt ? new Date(query.dataUpdatedAt).toISOString() : null,
    // A background refetch (interval tick or manual) while data is already
    // on screen — distinct from the initial load above.
    refreshing: query.isFetching && !query.isLoading,
    // Wrapped (not passed directly) so it stays a safe zero-arg callable even
    // when used directly as an onClick handler, which would otherwise forward
    // the click SyntheticEvent as refetch's RefetchOptions argument.
    refresh: () => query.refetch(),
  };
}
