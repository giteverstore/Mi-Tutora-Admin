import { useCallback, useEffect, useMemo, useState } from 'react';
import dayjs from '../utils/dayjs';
import {
  getVerificationQueue,
  getVerificationHistory,
  approveVerification,
  rejectVerification,
  requestReupload as serviceRequestReupload,
  getDocumentUrl as serviceGetDocumentUrl,
} from '../services/verificationService';

const ALL_VALUE = 'all';
const INITIAL_FILTERS = {
  status: ALL_VALUE,
  verificationType: ALL_VALUE,
  qualification: ALL_VALUE,
  category: ALL_VALUE,
};

function withViewedEvent(timeline, id) {
  if (timeline.some((ev) => ev.stage === 'viewed')) return timeline;
  return [
    ...timeline,
    { id: `${id}-viewed-live`, stage: 'viewed', label: 'Viewed', date: new Date().toISOString(), reason: null },
  ];
}

export default function useVerificationQueue() {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState(INITIAL_FILTERS);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    getVerificationQueue()
      .then((data) => { if (!cancelled) { setCases(data); setLoading(false); } })
      .catch((err) => { if (!cancelled) { setError(err); setLoading(false); } });
    return () => { cancelled = true; };
  }, []);

  const setFilter = useCallback((key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const clearFilters = useCallback(() => setFilters(INITIAL_FILTERS), []);

  const filteredCases = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return cases.filter((item) => {
      const matchesSearch =
        !term ||
        item.tutorName.toLowerCase().includes(term) ||
        item.tutorId.toLowerCase().includes(term) ||
        item.email.toLowerCase().includes(term);
      const matchesStatus = filters.status === ALL_VALUE || item.status === filters.status;
      const matchesType = filters.verificationType === ALL_VALUE || item.verificationType === filters.verificationType;
      const matchesQualification = filters.qualification === ALL_VALUE || item.qualification === filters.qualification;
      const matchesCategory = filters.category === ALL_VALUE || item.category === filters.category;
      return matchesSearch && matchesStatus && matchesType && matchesQualification && matchesCategory;
    });
  }, [cases, searchTerm, filters]);

  const summary = useMemo(() => {
    const today = dayjs().startOf('day');
    return {
      pending: cases.filter((item) => item.status === 'pending').length,
      approved: cases.filter((item) => item.status === 'approved').length,
      rejected: cases.filter((item) => item.status === 'rejected').length,
      needsReupload: cases.filter((item) => item.status === 'needs_reupload').length,
      verifiedToday: cases.filter(
        (item) => item.status === 'approved' && item.verifiedAt && dayjs(item.verifiedAt).isAfter(today),
      ).length,
    };
  }, [cases]);

  // Load history from Firestore and merge it into the case's timeline, then add the viewed event.
  const markViewed = useCallback((id) => {
    setCases((prev) =>
      prev.map((item) => (item.id !== id ? item : { ...item, timeline: withViewedEvent(item.timeline, id) })),
    );
    getVerificationHistory(id)
      .then((historyEvents) => {
        setCases((prev) =>
          prev.map((item) => {
            if (item.id !== id) return item;
            // Merge: keep the submitted event at front, append history events, re-apply viewed marker.
            const submitted = item.timeline.filter((ev) => ev.stage === 'submitted');
            const merged = [...submitted, ...historyEvents];
            return { ...item, timeline: withViewedEvent(merged, id) };
          }),
        );
      })
      .catch((err) => console.error('[verificationService] getHistory failed:', err));
  }, []);

  // Confirmed write: Firestore is updated first, local state reflects result.
  const approveCase = useCallback(async (id) => {
    const caseItem = cases.find((c) => c.id === id);
    await approveVerification(id, caseItem?.tutorName);
    const now = new Date().toISOString();
    setCases((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        return {
          ...item,
          status: 'approved',
          verifiedAt: now,
          panStatus: 'verified',
          documents: item.documents.map((d) => ({ ...d, status: d.status !== 'not_submitted' ? 'verified' : 'not_submitted' })),
          timeline: [
            ...item.timeline,
            { id: `${id}-approved-${now}`, stage: 'approved', label: 'Approved', date: now, reason: null },
          ],
        };
      }),
    );
  }, [cases]);

  const rejectCase = useCallback(async (id, reason) => {
    await rejectVerification(id, reason ?? '');
    const now = new Date().toISOString();
    setCases((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        return {
          ...item,
          status: 'rejected',
          panStatus: 'rejected',
          documents: item.documents.map((d) =>
            d.key === 'PAN_CARD' ? { ...d, status: 'rejected' } : d,
          ),
          timeline: [
            ...item.timeline,
            { id: `${id}-rejected-${now}`, stage: 'rejected', label: 'Rejected', date: now, reason: reason ?? null },
          ],
        };
      }),
    );
  }, []);

  const requestReupload = useCallback(async (id, reason) => {
    await serviceRequestReupload(id, reason ?? '');
    const now = new Date().toISOString();
    setCases((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        return {
          ...item,
          status: 'needs_reupload',
          panStatus: 'rejected',
          timeline: [
            ...item.timeline,
            { id: `${id}-reupload-${now}`, stage: 'needs_reupload', label: 'Requested Re-upload', date: now, reason: reason ?? null },
          ],
        };
      }),
    );
  }, []);

  const addNote = useCallback((id, text) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setCases((prev) =>
      prev.map((item) =>
        item.id !== id
          ? item
          : {
              ...item,
              notes: [
                { id: `${id}-note-${Date.now()}`, author: 'You (Admin)', date: new Date().toISOString(), text: trimmed },
                ...item.notes,
              ],
            },
      ),
    );
  }, []);

  const getDocumentUrl = useCallback((storagePath) => {
    return serviceGetDocumentUrl(storagePath);
  }, []);

  return {
    cases,
    filteredCases,
    summary,
    loading,
    error,
    searchTerm,
    setSearchTerm,
    filters,
    setFilter,
    clearFilters,
    markViewed,
    approveCase,
    rejectCase,
    requestReupload,
    addNote,
    getDocumentUrl,
  };
}
