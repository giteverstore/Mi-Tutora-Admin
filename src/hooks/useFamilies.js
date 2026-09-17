import { useCallback, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getFamilies,
  suspendFamily as serviceSuspend,
  reactivateFamily as serviceReactivate,
  terminateFamily as serviceTerminate,
} from '../services/familyService';

const ALL_VALUE = 'all';
const INITIAL_FILTERS = {
  accountStatus: ALL_VALUE,
  hasStudents: ALL_VALUE,
  city: ALL_VALUE,
};

const FAMILIES_KEY = ['families'];
// Stable fallback reference — `data ?? []` would create a new array (and
// invalidate every memo/callback that depends on it) on each render before
// the query resolves.
const EMPTY_FAMILIES = [];

export default function useFamilies() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState(INITIAL_FILTERS);

  const { data, isPending, error } = useQuery({ queryKey: FAMILIES_KEY, queryFn: getFamilies });
  const families = data ?? EMPTY_FAMILIES;

  const setFilter = useCallback((key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const clearFilters = useCallback(() => setFilters(INITIAL_FILTERS), []);

  const filteredFamilies = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();

    return families.filter((family) => {
      const matchesSearch =
        !term ||
        family.name.toLowerCase().includes(term) ||
        (family.platformUserId ?? '').toLowerCase().includes(term) ||
        family.phone.includes(term) ||
        family.email.toLowerCase().includes(term) ||
        family.city.toLowerCase().includes(term);

      const matchesStatus =
        filters.accountStatus === ALL_VALUE || family.accountStatus === filters.accountStatus;

      const matchesStudents =
        filters.hasStudents === ALL_VALUE ||
        (filters.hasStudents === 'yes' ? family.studentCount > 0 : family.studentCount === 0);

      const matchesCity =
        filters.city === ALL_VALUE || family.city === filters.city;

      return matchesSearch && matchesStatus && matchesStudents && matchesCity;
    });
  }, [families, searchTerm, filters]);

  const summary = useMemo(
    () => ({
      totalFamilies: families.length,
      activeFamilies: families.filter((f) => f.accountStatus === 'active').length,
      totalStudents: families.reduce((sum, f) => sum + f.studentCount, 0),
      activeTuitionRequests: families.reduce((sum, f) => sum + f.activeRequestCount, 0),
      reportedFamilies: families.filter((f) => f.reportCount > 0).length,
    }),
    [families],
  );

  const patchFamily = useCallback(
    (id, changes) => {
      queryClient.setQueryData(FAMILIES_KEY, (prev) =>
        prev?.map((f) => (f.id === id ? { ...f, ...changes } : f)),
      );
    },
    [queryClient],
  );

  const suspendMutation = useMutation({
    mutationFn: ({ id, reason, name }) => serviceSuspend(id, reason, name),
    onSuccess: (_result, { id, reason }) => patchFamily(id, { accountStatus: 'suspended', statusReason: reason ?? '' }),
  });

  const reactivateMutation = useMutation({
    mutationFn: ({ id, name }) => serviceReactivate(id, name),
    onSuccess: (_result, { id }) => patchFamily(id, { accountStatus: 'active', statusReason: '' }),
  });

  const terminateMutation = useMutation({
    mutationFn: ({ id }) => serviceTerminate(id),
    onSuccess: (_result, { id }) => patchFamily(id, { accountStatus: 'terminated' }),
  });

  const suspend = useCallback(
    (id, reason) => {
      const family = families.find((f) => f.id === id);
      return suspendMutation.mutateAsync({ id, reason, name: family?.name });
    },
    [families, suspendMutation],
  );

  const reactivate = useCallback(
    (id) => {
      const family = families.find((f) => f.id === id);
      return reactivateMutation.mutateAsync({ id, name: family?.name });
    },
    [families, reactivateMutation],
  );

  const terminate = useCallback((id) => terminateMutation.mutateAsync({ id }), [terminateMutation]);

  return {
    families,
    filteredFamilies,
    summary,
    loading: isPending,
    error,
    searchTerm,
    setSearchTerm,
    filters,
    setFilter,
    clearFilters,
    suspend,
    reactivate,
    terminate,
  };
}
