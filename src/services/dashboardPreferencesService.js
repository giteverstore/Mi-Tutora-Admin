import { DashboardPreferencesRepository } from '../repositories/dashboardPreferencesRepository';
import { WIDGET_DEFINITIONS, getAllWidgetKeys, getWorkspaceConfig } from './workspaceConfigService';

// Re-exported so existing importers (e.g. PreferencesDialog) don't need to
// change — the canonical widget catalog now lives in workspaceConfigService.
export { WIDGET_DEFINITIONS };

export const REFRESH_INTERVAL_OPTIONS = [
  { value: 30_000, label: '30 seconds' },
  { value: 60_000, label: '60 seconds' },
  { value: 300_000, label: '5 minutes' },
  { value: 0, label: 'Manual only' },
];

const ALL_WIDGET_KEYS = getAllWidgetKeys();

export const DEFAULT_PREFERENCES = {
  collapsedSections: [],
  refreshInterval: 60_000,
  defaultLandingPage: '/',
  compactMode: false,
  visibleWidgets: WIDGET_DEFINITIONS.reduce((acc, w) => ({ ...acc, [w.key]: true }), {}),
  widgetOrder: ALL_WIDGET_KEYS,
};

// Role config provides defaults only — any explicitly saved preference
// (visibleWidgets, widgetOrder, defaultLandingPage, ...) still wins over it.
function buildEffectiveDefaults(role) {
  const roleConfig = getWorkspaceConfig(role);
  return {
    ...DEFAULT_PREFERENCES,
    defaultLandingPage: roleConfig.defaultLandingPage,
    widgetOrder: roleConfig.widgetOrder,
    visibleWidgets: { ...DEFAULT_PREFERENCES.visibleWidgets, ...roleConfig.visibleWidgets },
  };
}

// Guards against a stored order missing widgets added after it was saved —
// known keys keep their saved position, anything new is appended at the end.
function normalizeWidgetOrder(order, fallbackOrder) {
  if (!Array.isArray(order)) return fallbackOrder;
  const known = order.filter((key) => ALL_WIDGET_KEYS.includes(key));
  const missing = ALL_WIDGET_KEYS.filter((key) => !known.includes(key));
  return [...known, ...missing];
}

// Merges stored preferences over role-aware defaults so preferences saved
// before a new field/widget existed still load correctly (missing keys fall
// back to default), while any field the admin has actually saved overrides
// the role default.
function mergeWithDefaults(stored, role) {
  const effectiveDefaults = buildEffectiveDefaults(role);
  if (!stored) return effectiveDefaults;
  return {
    ...effectiveDefaults,
    ...stored,
    visibleWidgets: { ...effectiveDefaults.visibleWidgets, ...(stored.visibleWidgets ?? {}) },
    collapsedSections: Array.isArray(stored.collapsedSections) ? stored.collapsedSections : [],
    widgetOrder: normalizeWidgetOrder(stored.widgetOrder, effectiveDefaults.widgetOrder),
  };
}

export async function getPreferences(role) {
  const stored = await DashboardPreferencesRepository.get();
  return mergeWithDefaults(stored, role);
}

export async function savePreferences(preferences) {
  return DashboardPreferencesRepository.save(preferences);
}

export async function resetPreferences(role) {
  await DashboardPreferencesRepository.clear();
  return buildEffectiveDefaults(role);
}
