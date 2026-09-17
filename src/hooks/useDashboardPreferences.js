import { useCallback, useEffect, useState } from 'react';
import {
  getPreferences,
  savePreferences,
  resetPreferences,
} from '../services/dashboardPreferencesService';

function logSaveFailed(err) {
  console.error('[dashboardPreferencesService] save failed:', err);
}

// role: the admin's role (see workspaceConfigService.ADMIN_ROLES) — provides
// the default layout until/unless the admin has explicitly saved preferences.
export function useDashboardPreferences(role) {
  const [preferences, setPreferences] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getPreferences(role).then((prefs) => {
      if (!cancelled) { setPreferences(prefs); setLoading(false); }
    });
    return () => { cancelled = true; };
  }, [role]);

  // Persists automatically after every change — components never touch storage directly.
  const updatePreferences = useCallback((changes) => {
    setPreferences((prev) => {
      const next = { ...prev, ...changes };
      savePreferences(next).catch(logSaveFailed);
      return next;
    });
  }, []);

  const setWidgetVisible = useCallback((key, visible) => {
    setPreferences((prev) => {
      const next = { ...prev, visibleWidgets: { ...prev.visibleWidgets, [key]: visible } };
      savePreferences(next).catch(logSaveFailed);
      return next;
    });
  }, []);

  // Data-layer support for future widget collapse/expand UI (not wired to any control yet).
  const toggleSectionCollapsed = useCallback((sectionKey) => {
    setPreferences((prev) => {
      const isCollapsed = prev.collapsedSections.includes(sectionKey);
      const collapsedSections = isCollapsed
        ? prev.collapsedSections.filter((k) => k !== sectionKey)
        : [...prev.collapsedSections, sectionKey];
      const next = { ...prev, collapsedSections };
      savePreferences(next).catch(logSaveFailed);
      return next;
    });
  }, []);

  const reset = useCallback(async () => {
    const defaults = await resetPreferences(role);
    setPreferences(defaults);
  }, [role]);

  return {
    preferences,
    loading,
    updatePreferences,
    setWidgetVisible,
    toggleSectionCollapsed,
    reset,
  };
}
