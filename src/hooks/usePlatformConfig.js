import { useCallback, useEffect, useState } from 'react';
import { getConfig, updateSection } from '../services/platformConfigService';
import { SECTION_DEFAULTS } from '../repositories/platformConfigRepository';

export { SECTION_DEFAULTS };

export default function usePlatformConfig() {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    getConfig()
      .then((data) => {
        if (!cancelled) { setConfig(data); setLoading(false); }
      })
      .catch((err) => {
        if (!cancelled) { setError(err); setLoading(false); }
      });
    return () => { cancelled = true; };
  }, []);

  // sectionKey: one of 'platformStatus' | 'versionConfig' | 'announcement' | 'operationalConfig' | 'featureFlags'
  // fields: flat object matching the section's field names (same as Firestore document fields)
  const saveSection = useCallback(async (sectionKey, fields) => {
    await updateSection(fields, sectionKey);
    setConfig((prev) => ({
      ...prev,
      [sectionKey]: { ...prev[sectionKey], ...fields },
    }));
  }, []);

  return { config, loading, error, saveSection };
}
