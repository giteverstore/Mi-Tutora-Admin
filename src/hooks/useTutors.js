import { useCallback, useEffect, useMemo, useState } from 'react';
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

export default function useTutors() {
  const [tutors, setTutors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState(INITIAL_FILTERS);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    getTutors()
      .then((data) => {
        if (!cancelled) { setTutors(data); setLoading(false); }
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

  const updateTutorLocal = useCallback((id, changes) => {
    setTutors((prev) => prev.map((t) => (t.id === id ? { ...t, ...changes } : t)));
  }, []);

  const suspend = useCallback(async (id, reason) => {
    await serviceSuspend(id, reason);
    updateTutorLocal(id, { accountStatus: 'suspended', statusReason: reason ?? '' });
  }, [updateTutorLocal]);

  const reactivate = useCallback(async (id) => {
    await serviceReactivate(id);
    updateTutorLocal(id, { accountStatus: 'active', statusReason: '' });
  }, [updateTutorLocal]);

  const terminate = useCallback(async (id) => {
    await serviceTerminate(id);
    updateTutorLocal(id, { accountStatus: 'terminated' });
  }, [updateTutorLocal]);

  const resetVerification = useCallback(async (id) => {
    await serviceResetVerification(id);
    updateTutorLocal(id, { verificationStatus: 'not_submitted', reviewAction: null });
  }, [updateTutorLocal]);

  return {
    tutors,
    filteredTutors,
    summary,
    loading,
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
