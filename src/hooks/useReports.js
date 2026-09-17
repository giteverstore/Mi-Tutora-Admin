import { useCallback, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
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

const REPORTS_KEY = ['reports'];
// Stable fallback reference — `data ?? []` would create a new array (and
// invalidate every memo/callback that depends on it) on each render before
// the query resolves.
const EMPTY_REPORTS = [];

function mergeTimeline(baseTimeline, historyEvents) {
  const submitted = baseTimeline.filter((ev) => ev.stage === 'submitted');
  return [...submitted, ...historyEvents];
}

export default function useReports() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState(INITIAL_FILTERS);

  const { data, isPending, error } = useQuery({ queryKey: REPORTS_KEY, queryFn: getReports });
  const reports = data ?? EMPTY_REPORTS;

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

  const patchReport = useCallback(
    (id, updater) => {
      queryClient.setQueryData(REPORTS_KEY, (prev) =>
        prev?.map((item) => (item.id === id ? updater(item) : item)),
      );
    },
    [queryClient],
  );

  // Lazy history loading — called when the detail drawer opens. Not a
  // mutation (no write, just a deferred read merged into the cached item).
  const markViewed = useCallback(
    (id) => {
      getReportHistory(id)
        .then((historyEvents) => {
          patchReport(id, (item) => ({ ...item, timeline: mergeTimeline(item.timeline, historyEvents) }));
        })
        .catch((err) => console.error('[useReports] getHistory failed:', err));
    },
    [patchReport],
  );

  const assignToMeMutation = useMutation({
    mutationFn: ({ id }) => serviceAssignToMe(id),
    onSuccess: (uid, { id }) => {
      const now = new Date().toISOString();
      patchReport(id, (item) => ({
        ...item,
        status: 'under_review',
        assignedTo: uid,
        assignedAt: now,
        updatedAt: now,
        timeline: [...item.timeline, { id: `${id}-assign-${now}`, stage: 'under_review', label: 'Assigned to Admin', date: now, reason: null }],
      }));
    },
  });

  const markInProgressMutation = useMutation({
    mutationFn: ({ id }) => serviceMarkInProgress(id),
    onSuccess: (_result, { id }) => {
      const now = new Date().toISOString();
      patchReport(id, (item) => ({
        ...item,
        status: 'under_review',
        updatedAt: now,
        timeline: [...item.timeline, { id: `${id}-inprogress-${now}`, stage: 'under_review', label: 'Marked In Progress', date: now, reason: null }],
      }));
    },
  });

  const resolveCaseMutation = useMutation({
    mutationFn: ({ id, resolutionNotes, trackingId }) => serviceResolveReport(id, resolutionNotes, trackingId),
    onSuccess: (_result, { id, resolutionNotes }) => {
      const now = new Date().toISOString();
      patchReport(id, (item) => ({
        ...item,
        status: 'resolved',
        adminNotes: resolutionNotes,
        resolvedAt: now,
        updatedAt: now,
        timeline: [
          ...item.timeline,
          { id: `${id}-resolved-${now}`, stage: 'resolved', label: 'Resolved', date: now, reason: resolutionNotes },
        ],
      }));
    },
  });

  const rejectCaseMutation = useMutation({
    mutationFn: ({ id, reason }) => serviceRejectReport(id, reason),
    onSuccess: (_result, { id, reason }) => {
      const now = new Date().toISOString();
      patchReport(id, (item) => ({
        ...item,
        status: 'rejected',
        adminNotes: reason,
        updatedAt: now,
        timeline: [
          ...item.timeline,
          { id: `${id}-rejected-${now}`, stage: 'rejected', label: 'Rejected', date: now, reason },
        ],
      }));
    },
  });

  const escalateCaseMutation = useMutation({
    mutationFn: ({ id, reason }) => serviceEscalateReport(id, reason),
    onSuccess: (_result, { id, reason }) => {
      const now = new Date().toISOString();
      patchReport(id, (item) => ({
        ...item,
        status: 'escalated',
        updatedAt: now,
        timeline: [
          ...item.timeline,
          { id: `${id}-escalated-${now}`, stage: 'escalated', label: 'Escalated', date: now, reason },
        ],
      }));
    },
  });

  const assignToMe = useCallback((id) => assignToMeMutation.mutateAsync({ id }), [assignToMeMutation]);
  const markInProgress = useCallback((id) => markInProgressMutation.mutateAsync({ id }), [markInProgressMutation]);

  const resolveCase = useCallback(
    (id, resolutionNotes) => {
      const reportItem = reports.find((r) => r.id === id);
      return resolveCaseMutation.mutateAsync({ id, resolutionNotes, trackingId: reportItem?.trackingId });
    },
    [reports, resolveCaseMutation],
  );

  const rejectCase = useCallback((id, reason) => rejectCaseMutation.mutateAsync({ id, reason }), [rejectCaseMutation]);
  const escalateCase = useCallback((id, reason) => escalateCaseMutation.mutateAsync({ id, reason }), [escalateCaseMutation]);

  // Client-only — no service call, no persistence (matches prior behavior:
  // this was never written to Firestore before this migration either).
  const addNote = useCallback(
    (id, text) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      patchReport(id, (item) => ({
        ...item,
        notes: [
          { id: `${id}-note-${Date.now()}`, author: 'You (Admin)', date: new Date().toISOString(), text: trimmed },
          ...item.notes,
        ],
      }));
    },
    [patchReport],
  );

  const getEvidenceUrl = useCallback((storagePath) => serviceGetEvidenceUrl(storagePath), []);

  return {
    reports,
    filteredReports,
    summary,
    loading: isPending,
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
