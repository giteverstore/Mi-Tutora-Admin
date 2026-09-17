const STORAGE_KEY = 'mi_tutora_dashboard_preferences';

// localStorage-backed for now. All methods are async so that a future
// Firestore-backed implementation (e.g. users/{adminUid}/dashboard_preferences)
// can be dropped in without changing DashboardPreferencesService or any hook/component.
export const DashboardPreferencesRepository = {
  async get() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },

  async save(preferences) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    } catch {
      // quota exceeded or private browsing — silently skip
    }
    return preferences;
  },

  async clear() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  },
};
