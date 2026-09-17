import { useCallback, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getStudents,
  deactivateStudent as serviceDeactivate,
  reactivateStudent as serviceReactivate,
  updateStudent as serviceUpdate,
} from '../services/studentService';

const ALL_VALUE = 'all';
const INITIAL_FILTERS = {
  accountStatus: ALL_VALUE,
  category: ALL_VALUE,
  board: ALL_VALUE,
  preferredMode: ALL_VALUE,
};

const STUDENTS_KEY = ['students'];
// Stable fallback reference — `data ?? []` would create a new array (and
// invalidate every memo/callback that depends on it) on each render before
// the query resolves.
const EMPTY_STUDENTS = [];

export default function useStudents() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState(INITIAL_FILTERS);

  const { data, isPending, error } = useQuery({ queryKey: STUDENTS_KEY, queryFn: getStudents });
  const students = data ?? EMPTY_STUDENTS;

  const setFilter = useCallback((key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const clearFilters = useCallback(() => setFilters(INITIAL_FILTERS), []);

  const filteredStudents = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();

    return students.filter((student) => {
      const matchesSearch =
        !term ||
        student.name.toLowerCase().includes(term) ||
        (student.platformUserId ?? '').toLowerCase().includes(term) ||
        (student.parentName ?? '').toLowerCase().includes(term) ||
        (student.email ?? '').toLowerCase().includes(term);

      const matchesStatus =
        filters.accountStatus === ALL_VALUE || student.accountStatus === filters.accountStatus;

      const matchesCategory =
        filters.category === ALL_VALUE || student.category.toLowerCase() === filters.category;

      const matchesBoard =
        filters.board === ALL_VALUE || student.board === filters.board;

      const matchesMode =
        filters.preferredMode === ALL_VALUE || student.preferredMode === filters.preferredMode;

      return matchesSearch && matchesStatus && matchesCategory && matchesBoard && matchesMode;
    });
  }, [students, searchTerm, filters]);

  const summary = useMemo(
    () => ({
      total: students.length,
      active: students.filter((s) => s.accountStatus === 'active').length,
      assignedTutor: students.filter((s) => s.assignedTutorId).length,
      activeRequests: students.filter((s) => s.activeTuitionRequest).length,
      inactive: students.filter((s) => s.accountStatus === 'inactive').length,
    }),
    [students],
  );

  const patchStudent = useCallback(
    (id, changes) => {
      queryClient.setQueryData(STUDENTS_KEY, (prev) =>
        prev?.map((s) => (s.id === id ? { ...s, ...changes } : s)),
      );
    },
    [queryClient],
  );

  const deactivateMutation = useMutation({
    mutationFn: ({ id, reason, name }) => serviceDeactivate(id, reason, name),
    onSuccess: (_result, { id, reason }) => patchStudent(id, { accountStatus: 'inactive', statusReason: reason ?? '' }),
  });

  const reactivateMutation = useMutation({
    mutationFn: ({ id, name }) => serviceReactivate(id, name),
    onSuccess: (_result, { id }) => patchStudent(id, { accountStatus: 'active', statusReason: '' }),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, fields, name }) => serviceUpdate(id, fields, name),
    onSuccess: (_result, { id, fields }) => {
      // fields.category is the raw lowercase Firestore value (e.g. "programming");
      // cached data uses the capitalized display form the repository derives.
      const displayFields = fields.category
        ? { ...fields, category: fields.category.charAt(0).toUpperCase() + fields.category.slice(1) }
        : fields;
      patchStudent(id, displayFields);
    },
  });

  const deactivate = useCallback(
    (id, reason) => {
      const student = students.find((s) => s.id === id);
      return deactivateMutation.mutateAsync({ id, reason, name: student?.name });
    },
    [students, deactivateMutation],
  );

  const reactivate = useCallback(
    (id) => {
      const student = students.find((s) => s.id === id);
      return reactivateMutation.mutateAsync({ id, name: student?.name });
    },
    [students, reactivateMutation],
  );

  const update = useCallback(
    (id, fields) => {
      const student = students.find((s) => s.id === id);
      return updateMutation.mutateAsync({ id, fields, name: student?.name });
    },
    [students, updateMutation],
  );

  return {
    students,
    filteredStudents,
    summary,
    loading: isPending,
    error,
    searchTerm,
    setSearchTerm,
    filters,
    setFilter,
    clearFilters,
    deactivate,
    reactivate,
    update,
  };
}
