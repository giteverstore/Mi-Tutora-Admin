// Centralized WorkspaceConfiguration module (P2.8.2.7 — Role-Based Workspaces).
//
// This is the single source of truth for (a) the catalog of dashboard widgets
// and (b) each admin role's default workspace: which widgets are visible, in
// what order, the default landing page after login, and which quick actions /
// navigation shortcuts are surfaced. Dashboard.jsx and its widgets consume this
// data — none of them contain role-specific branching themselves.
//
// Adding a new role or a new widget never requires touching a dashboard
// component: extend ROLE_WORKSPACES (role) or WIDGET_DEFINITIONS (widget) here.

export const ADMIN_ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  OPERATIONS: 'OPERATIONS',
  SUPPORT: 'SUPPORT',
};

// Canonical widget catalog — keys map 1:1 to the DashboardSection blocks in
// src/pages/Dashboard.jsx. dashboardPreferencesService re-exports this so
// existing importers (e.g. PreferencesDialog) don't need to change.
export const WIDGET_DEFINITIONS = [
  { key: 'alerts', label: 'Executive Alerts' },
  { key: 'metrics', label: 'Platform Metrics' },
  { key: 'todayActivity', label: "Today's Activity" },
  { key: 'operationsHealth', label: 'Operations Health' },
  { key: 'slaGoals', label: 'SLA & Operational Goals' },
  { key: 'marketplace', label: 'Marketplace Overview' },
  { key: 'revenue', label: 'Revenue' },
  { key: 'platformStatus', label: 'Platform Status' },
  { key: 'announcements', label: 'Admin Announcements' },
  { key: 'quickActions', label: 'Quick Actions' },
  { key: 'workspace', label: 'Workspace' },
  { key: 'systemHealth', label: 'System Health' },
  { key: 'systemEvents', label: 'System Events' },
];

const ALL_WIDGET_KEYS = WIDGET_DEFINITIONS.map((w) => w.key);

// Per-role definition. `focusWidgetKeys` doubles as both the visible-widget
// allow-list and the priority prefix of the widget order — everything else
// is still reachable (via the Preferences dialog) and appended after, in
// catalog order, so a widget re-enabled manually always has a defined slot.
const ROLE_WORKSPACES = {
  [ADMIN_ROLES.SUPER_ADMIN]: {
    // Focus: Executive Dashboard, Platform Control, Marketplace Pricing, System Health, Revenue, Admin Activity
    focusWidgetKeys: ['alerts', 'metrics', 'todayActivity', 'platformStatus', 'marketplace', 'revenue', 'systemHealth', 'workspace', 'quickActions'],
    defaultLandingPage: '/',
    quickActionIds: ['verify', 'reports', 'pricing', 'settings', 'announce'],
    navigationShortcutPaths: ['/analytics', '/payments'],
  },
  [ADMIN_ROLES.OPERATIONS]: {
    // Focus: Pending Verifications, Reports, Tutor Operations, Family Operations, Admin Activity
    focusWidgetKeys: ['alerts', 'operationsHealth', 'slaGoals', 'workspace', 'quickActions'],
    defaultLandingPage: '/verification',
    quickActionIds: ['verify', 'reports', 'tutors', 'families'],
    navigationShortcutPaths: ['/verification', '/reports', '/tutors', '/families'],
  },
  [ADMIN_ROLES.SUPPORT]: {
    // Focus: Reports, Families, Tutors, Announcements, Recently Viewed
    focusWidgetKeys: ['operationsHealth', 'announcements', 'workspace', 'quickActions'],
    defaultLandingPage: '/reports',
    quickActionIds: ['reports', 'tutors', 'families', 'announce'],
    navigationShortcutPaths: ['/reports', '/tutors', '/families'],
  },
};

function buildVisibility(focusWidgetKeys) {
  return ALL_WIDGET_KEYS.reduce((acc, key) => ({ ...acc, [key]: focusWidgetKeys.includes(key) }), {});
}

function buildOrder(focusWidgetKeys) {
  return [...focusWidgetKeys, ...ALL_WIDGET_KEYS.filter((key) => !focusWidgetKeys.includes(key))];
}

// Resolves a role string (as read from the admin's Firebase custom claim,
// see authService.js) to its full workspace configuration. Unrecognized or
// missing roles (e.g. FINANCE, not yet designed for) fall back to SUPER_ADMIN
// so the dashboard never renders with an empty/unknown workspace.
export function getWorkspaceConfig(role) {
  const config = ROLE_WORKSPACES[role] ?? ROLE_WORKSPACES[ADMIN_ROLES.SUPER_ADMIN];
  return {
    visibleWidgets: buildVisibility(config.focusWidgetKeys),
    widgetOrder: buildOrder(config.focusWidgetKeys),
    defaultLandingPage: config.defaultLandingPage,
    quickActionIds: config.quickActionIds,
    navigationShortcutPaths: config.navigationShortcutPaths,
  };
}

export function getAllWidgetKeys() {
  return ALL_WIDGET_KEYS;
}
