import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  getReports,
  getReportHistory,
  assignToMe as serviceAssignToMe,
  markInProgress as serviceMarkInProgress,
  resolveReport as serviceResolveReport,
  rejectReport as serviceRejectReport,
  escalateReport as serviceEscalateReport,
  getEvidenceUrl as serviceGetEvidenceUrl,
} from '../services/reportService';
import dayjs from '../utils/dayjs';

const ALL_VALUE = 'all';
const INITIAL_FILTERS = {
  status: ALL_VALUE,
  priority: ALL_VALUE,
  category: ALL_VALUE,
  submissionDate: ALL_VALUE,
};

const SUBMISSION_WINDOW_DAYS = { today: 1, last7: 7, last30: 30 };

function mergeTimeline(baseTimeline, historyEvents) {
  const submitted = baseTimeline.filter((ev) => ev.stage === 'submitted');
  return [...submitted, ...historyEvents];
}

export default function useReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState(INITIAL_FILTERS);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    getReports()
      .then((data) => {
        if (!cancelled) { setReports(data); setLoading(false); }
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

  const filteredReports = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return reports.filter((item) => {
      const matchesSearch =
        !term ||
        item.trackingId.toLowerCase().includes(term) ||
        item.tutorId.toLowerCase().includes(term) ||
        item.parentId.toLowerCase().includes(term) ||
        item.category.toLowerCase().includes(term);

      const matchesStatus = filters.status === ALL_VALUE || item.status === filters.status;
      const matchesPriority = filters.priority === ALL_VALUE || item.priority === filters.priority;
      const matchesCategory = filters.category === ALL_VALUE || item.category === filters.category;
      const matchesSubmissionDate =
        filters.submissionDate === ALL_VALUE ||
        dayjs().diff(dayjs(item.submittedDate), 'day') < SUBMISSION_WINDOW_DAYS[filters.submissionDate];

      return matchesSearch && matchesStatus && matchesPriority && matchesCategory && matchesSubmissionDate;
    });
  }, [reports, searchTerm, filters]);

  const summary = useMemo(() => ({
    open: reports.filter((item) => item.status === 'pending' || item.status === 'open').length,
    inProgress: reports.filter((item) => item.status === 'under_review').length,
    resolved: reports.filter((item) => item.status === 'resolved').length,
    rejected: reports.filter((item) => item.status === 'rejected').length,
    highPriority: reports.filter((item) => item.priority === 'high' || item.priority === 'critical').length,
  }), [reports]);

  // Lazy history loading — called when the detail drawer opens
  const markViewed = useCallback((id) => {
    getReportHistory(id)
      .then((historyEvents) => {
        setReports((prev) =>
          prev.map((item) => {
            if (item.id !== id) return item;
            return { ...item, timeline: mergeTimeline(item.timeline, historyEvents) };
          }),
        );
      })
      .catch((err) => console.error('[useReports] getHistory failed:', err));
  }, []);

  const assignToMe = useCallback(async (id) => {
    const uid = await serviceAssignToMe(id);
    const now = new Date().toISOString();
    setReports((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        return {
          ...item,
          status: 'under_review',
          assignedTo: uid,
          assignedAt: now,
          updatedAt: now,
          timeline: [...item.timeline, { id: `${id}-assign-${now}`, stage: 'under_review', label: 'Assigned to Admin', date: now, reason: null }],
        };
      }),
    );
  }, []);

  const markInProgress = useCallback(async (id) => {
    await serviceMarkInProgress(id);
    const now = new Date().toISOString();
    setReports((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        return {
          ...item,
          status: 'under_review',
          updatedAt: now,
          timeline: [...item.timeline, { id: `${id}-inprogress-${now}`, stage: 'under_review', label: 'Marked In Progress', date: now, reason: null }],
        };
      }),
    );
  }, []);

  const resolveCase = useCallback(async (id, resolutionNotes) => {
    await serviceResolveReport(id, resolutionNotes);
    const now = new Date().toISOString();
    setReports((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        return {
          ...item,
          status: 'resolved',
          adminNotes: resolutionNotes,
          resolvedAt: now,
          updatedAt: now,
          timeline: [
            ...item.timeline,
            { id: `${id}-resolved-${now}`, stage: 'resolved', label: 'Resolved', date: now, reason: resolutionNotes },
          ],
        };
      }),
    );
  }, []);

  const rejectCase = useCallback(async (id, reason) => {
    await serviceRejectReport(id, reason);
    const now = new Date().toISOString();
    setReports((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        return {
          ...item,
          status: 'rejected',
          adminNotes: reason,
          updatedAt: now,
          timeline: [
            ...item.timeline,
            { id: `${id}-rejected-${now}`, stage: 'rejected', label: 'Rejected', date: now, reason },
          ],
        };
      }),
    );
  }, []);

  const escalateCase = useCallback(async (id, reason) => {
    await serviceEscalateReport(id, reason);
    const now = new Date().toISOString();
    setReports((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        return {
          ...item,
          status: 'escalated',
          updatedAt: now,
          timeline: [
            ...item.timeline,
            { id: `${id}-escalated-${now}`, stage: 'escalated', label: 'Escalated', date: now, reason },
          ],
        };
      }),
    );
  }, []);

  const addNote = useCallback((id, text) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setReports((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              notes: [
                { id: `${id}-note-${Date.now()}`, author: 'You (Admin)', date: new Date().toISOString(), text: trimmed },
                ...item.notes,
              ],
            }
          : item,
      ),
    );
  }, []);

  const getEvidenceUrl = useCallback((storagePath) => serviceGetEvidenceUrl(storagePath), []);

  return {
    reports,
    filteredReports,
    summary,
    loading,
    error,
    searchTerm,
    setSearchTerm,
    filters,
    setFilter,
    clearFilters,
    markViewed,
    assignToMe,
    markInProgress,
    resolveCase,
    rejectCase,
    escalateCase,
    addNote,
    getEvidenceUrl,
  };
}
