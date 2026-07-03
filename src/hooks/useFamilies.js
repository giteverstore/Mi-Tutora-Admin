import { useCallback, useEffect, useMemo, useState } from 'react';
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

export default function useFamilies() {
  const [families, setFamilies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState(INITIAL_FILTERS);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    getFamilies()
      .then((data) => {
        if (!cancelled) { setFamilies(data); setLoading(false); }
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

  const updateLocal = useCallback((id, changes) => {
    setFamilies((prev) => prev.map((f) => (f.id === id ? { ...f, ...changes } : f)));
  }, []);

  const suspend = useCallback(
    async (id, reason) => {
      await serviceSuspend(id, reason);
      updateLocal(id, { accountStatus: 'suspended', statusReason: reason ?? '' });
    },
    [updateLocal],
  );

  const reactivate = useCallback(
    async (id) => {
      await serviceReactivate(id);
      updateLocal(id, { accountStatus: 'active', statusReason: '' });
    },
    [updateLocal],
  );

  const terminate = useCallback(
    async (id) => {
      await serviceTerminate(id);
      updateLocal(id, { accountStatus: 'terminated' });
    },
    [updateLocal],
  );

  return {
    families,
    filteredFamilies,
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
  };
}
