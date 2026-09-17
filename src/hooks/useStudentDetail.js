import { useCallback, useEffect, useState } from 'react';
import { StudentRepository } from '../repositories/studentRepository';
import {
  deactivateStudent,
  reactivateStudent,
  updateStudent,
} from '../services/studentService';

export function useStudentDetail(studentId) {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    if (!studentId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await StudentRepository.getById(studentId);
      setStudent(data);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [studentId]);

  useEffect(() => {
    load();
  }, [load]);

  const deactivate = useCallback(
    async (reason) => {
      await deactivateStudent(studentId, reason, student?.name);
      await load();
    },
    [studentId, student, load],
  );

  const reactivate = useCallback(async () => {
    await reactivateStudent(studentId, student?.name);
    await load();
  }, [studentId, student, load]);

  const update = useCallback(
    async (fields) => {
      await updateStudent(studentId, fields, student?.name);
      await load();
    },
    [studentId, student, load],
  );

  return {
    student,
    loading,
    error,
    refresh: load,
    deactivate,
    reactivate,
    update,
  };
}
