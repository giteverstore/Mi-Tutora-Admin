import { useCallback, useEffect, useState } from 'react';
import { TutorRepository } from '../repositories/tutorRepository';
import {
  suspendTutor,
  reactivateTutor,
  terminateTutor,
  resetVerification,
} from '../services/tutorService';

export function useTutorDetail(tutorId) {
  const [tutor, setTutor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    if (!tutorId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await TutorRepository.getById(tutorId);
      setTutor(data);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [tutorId]);

  useEffect(() => {
    load();
  }, [load]);

  const suspend = useCallback(
    async (reason) => {
      await suspendTutor(tutorId, reason, tutor?.name);
      await load();
    },
    [tutorId, tutor, load],
  );

  const reactivate = useCallback(async () => {
    await reactivateTutor(tutorId, tutor?.name);
    await load();
  }, [tutorId, tutor, load]);

  const terminate = useCallback(async () => {
    await terminateTutor(tutorId);
    await load();
  }, [tutorId, load]);

  const resetVerif = useCallback(async () => {
    await resetVerification(tutorId);
    await load();
  }, [tutorId, load]);

  return {
    tutor,
    loading,
    error,
    refresh: load,
    suspend,
    reactivate,
    terminate,
    resetVerification: resetVerif,
  };
}
