import { useCallback, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getTutors,
  suspendTutor as serviceSuspend,
  reactivateTutor as serviceReactivate,
  terminateTutor as serviceTerminate,
  resetVerification as serviceResetVerification,
} from '../services/tutorService';

const ALL_VALUE = 'all';
const INITIAL_FILTERS = {
  verificationStatus: ALL_VALUE,
  accountStatus: ALL_VALUE,
  category: ALL_VALUE,
  tier: ALL_VALUE,
  rating: ALL_VALUE,
  mode: ALL_VALUE,
};

const TUTORS_KEY = ['tutors'];
// Stable fallback reference — `data ?? []` would create a new array (and
// invalidate every memo/callback that depends on it) on each render before
// the query resolves.
const EMPTY_TUTORS = [];

export default function useTutors() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState(INITIAL_FILTERS);

  const { data, isPending, error } = useQuery({ queryKey: TUTORS_KEY, queryFn: getTutors });
  const tutors = data ?? EMPTY_TUTORS;

  const setFilter = useCallback((key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const clearFilters = useCallback(() => setFilters(INITIAL_FILTERS), []);

  const filteredTutors = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();

    return tutors.filter((tutor) => {
      const matchesSearch =
        !term ||
        tutor.name.toLowerCase().includes(term) ||
        tutor.platformUserId.toLowerCase().includes(term) ||
        tutor.email.toLowerCase().includes(term) ||
        tutor.phone.includes(term) ||
        tutor.city.toLowerCase().includes(term);

      const matchesVerification =
        filters.verificationStatus === ALL_VALUE || tutor.verificationStatus === filters.verificationStatus;
      const matchesAccountStatus =
        filters.accountStatus === ALL_VALUE || tutor.accountStatus === filters.accountStatus;
      const matchesCategory =
        filters.category === ALL_VALUE || tutor.category === filters.category;
      const matchesTier =
        filters.tier === ALL_VALUE || tutor.tier === filters.tier;
      const matchesMode =
        filters.mode === ALL_VALUE || tutor.mode === filters.mode;
      const matchesRating = (() => {
        if (filters.rating === ALL_VALUE) return true;
        if (filters.rating === '4plus') return tutor.rating >= 4;
        if (filters.rating === '3plus') return tutor.rating >= 3;
        return tutor.rating < 3;
      })();

      return (
        matchesSearch &&
        matchesVerification &&
        matchesAccountStatus &&
        matchesCategory &&
        matchesTier &&
        matchesMode &&
        matchesRating
      );
    });
  }, [tutors, searchTerm, filters]);

  const summary = useMemo(() => ({
    total: tutors.length,
    verified: tutors.filter((t) => t.verificationStatus === 'approved').length,
    premium: tutors.filter((t) => t.tier === 'PREMIUM').length,
    pendingVerification: tutors.filter((t) => t.verificationStatus === 'pending').length,
    suspended: tutors.filter((t) => t.accountStatus === 'suspended').length,
  }), [tutors]);

  // Every mutation patches only the ['tutors'] cache entry in place (no
  // refetch, no cross-entity invalidation) — the same instant-update UX the
  // old local setState gave, just backed by the query cache instead.
  const patchTutor = useCallback(
    (id, changes) => {
      queryClient.setQueryData(TUTORS_KEY, (prev) =>
        prev?.map((t) => (t.id === id ? { ...t, ...changes } : t)),
      );
    },
    [queryClient],
  );

  const suspendMutation = useMutation({
    mutationFn: ({ id, reason, name }) => serviceSuspend(id, reason, name),
    onSuccess: (_result, { id, reason }) => patchTutor(id, { accountStatus: 'suspended', statusReason: reason ?? '' }),
  });

  const reactivateMutation = useMutation({
    mutationFn: ({ id, name }) => serviceReactivate(id, name),
    onSuccess: (_result, { id }) => patchTutor(id, { accountStatus: 'active', statusReason: '' }),
  });

  const terminateMutation = useMutation({
    mutationFn: ({ id }) => serviceTerminate(id),
    onSuccess: (_result, { id }) => patchTutor(id, { accountStatus: 'terminated' }),
  });

  const resetVerificationMutation = useMutation({
    mutationFn: ({ id }) => serviceResetVerification(id),
    onSuccess: (_result, { id }) => patchTutor(id, { verificationStatus: 'not_submitted', reviewAction: null }),
  });

  const suspend = useCallback(
    (id, reason) => {
      const tutor = tutors.find((t) => t.id === id);
      return suspendMutation.mutateAsync({ id, reason, name: tutor?.name });
    },
    [tutors, suspendMutation],
  );

  const reactivate = useCallback(
    (id) => {
      const tutor = tutors.find((t) => t.id === id);
      return reactivateMutation.mutateAsync({ id, name: tutor?.name });
    },
    [tutors, reactivateMutation],
  );

  const terminate = useCallback((id) => terminateMutation.mutateAsync({ id }), [terminateMutation]);

  const resetVerification = useCallback(
    (id) => resetVerificationMutation.mutateAsync({ id }),
    [resetVerificationMutation],
  );

  return {
    tutors,
    filteredTutors,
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
    resetVerification,
  };
}
