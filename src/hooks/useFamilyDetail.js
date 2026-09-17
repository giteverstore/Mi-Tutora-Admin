import { useCallback, useEffect, useState } from 'react';
import { FamilyRepository } from '../repositories/familyRepository';
import {
  suspendFamily,
  reactivateFamily,
  terminateFamily,
} from '../services/familyService';

export function useFamilyDetail(parentId) {
  const [family, setFamily] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    if (!parentId) return;
    setLoading(true);
    setError(null);
    try {
      const data = await FamilyRepository.getById(parentId);
      setFamily(data);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [parentId]);

  useEffect(() => {
    load();
  }, [load]);

  const suspend = useCallback(
    async (reason) => {
      await suspendFamily(parentId, reason, family?.name);
      await load();
    },
    [parentId, family, load],
  );

  const reactivate = useCallback(async () => {
    await reactivateFamily(parentId, family?.name);
    await load();
  }, [parentId, family, load]);

  const terminate = useCallback(async () => {
    await terminateFamily(parentId);
    await load();
  }, [parentId, load]);

  return {
    family,
    loading,
    error,
    refresh: load,
    suspend,
    reactivate,
    terminate,
  };
}
