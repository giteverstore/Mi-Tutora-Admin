// Centralized route permission configuration (P2.8.4 — Authorization Layer).
//
// This is the single source of truth for which admin role can reach which
// route. RoleProtectedRoute, NavigationDrawer, and GlobalSearch all consume
// canAccessRoute()/getRouteLabel() instead of embedding their own role
// checks — adding a new role or route never requires touching those
// components, only ROLE_ROUTE_ACCESS (and ROUTE_LABELS) below.
//
// Reuses ADMIN_ROLES from workspaceConfigService.js (the existing role-based
// workspace architecture this ticket extends) rather than redefining roles.
import { ADMIN_ROLES } from './workspaceConfigService';

// Logical route groups — one per top-level nav destination. Detail pages
// (e.g. /tutors/:id) share their parent's key since they're gated together
// in AppRoutes.jsx.
export const ROUTE_KEYS = {
  DASHBOARD: 'dashboard',
  TUTORS: 'tutors',
  FAMILIES: 'families',
  STUDENTS: 'students',
  VERIFICATION: 'verification',
  MARKETPLACE_PRICING: 'marketplacePricing',
  REPORTS: 'reports',
  PAYMENTS: 'payments',
  ANALYTICS: 'analytics',
  AUDIT: 'audit',
  PLATFORM_CONFIG: 'platformConfig',
};

const ROUTE_LABELS = {
  [ROUTE_KEYS.DASHBOARD]: 'the Executive Dashboard',
  [ROUTE_KEYS.TUTORS]: 'Tutor Operations',
  [ROUTE_KEYS.FAMILIES]: 'Family Operations',
  [ROUTE_KEYS.STUDENTS]: 'Students',
  [ROUTE_KEYS.VERIFICATION]: 'Verification',
  [ROUTE_KEYS.MARKETPLACE_PRICING]: 'Marketplace Pricing',
  [ROUTE_KEYS.REPORTS]: 'Reports',
  [ROUTE_KEYS.PAYMENTS]: 'Payments',
  [ROUTE_KEYS.ANALYTICS]: 'Analytics',
  [ROUTE_KEYS.AUDIT]: 'Audit & Compliance',
  [ROUTE_KEYS.PLATFORM_CONFIG]: 'Platform Configuration',
};

// A role entry of ALL_ROUTES means unrestricted access, so SUPER_ADMIN (and
// any future "full access" role) never has to enumerate every route key —
// new route keys are automatically included.
const ALL_ROUTES = '*';

// Per-role allow-list. To add a new role (FINANCE, MARKETING, CONTENT, ...),
// add one entry here — RoleProtectedRoute, NavigationDrawer, and GlobalSearch
// never need to change.
const ROLE_ROUTE_ACCESS = {
  [ADMIN_ROLES.SUPER_ADMIN]: ALL_ROUTES,

  // Executive Dashboard, Tutor Operations, Family Operations, Verification,
  // Reports, Audit.
  [ADMIN_ROLES.OPERATIONS]: [
    ROUTE_KEYS.DASHBOARD,
    ROUTE_KEYS.TUTORS,
    ROUTE_KEYS.FAMILIES,
    ROUTE_KEYS.VERIFICATION,
    ROUTE_KEYS.REPORTS,
    ROUTE_KEYS.AUDIT,
  ],

  // Dashboard, Tutor Operations, Family Operations, Reports. (Announcements
  // and Recently Viewed are dashboard widgets, not routes — already handled
  // by workspaceConfigService's per-role widget visibility.) No Platform
  // Configuration, no Marketplace Pricing, no Audit Administration.
  [ADMIN_ROLES.SUPPORT]: [
    ROUTE_KEYS.DASHBOARD,
    ROUTE_KEYS.TUTORS,
    ROUTE_KEYS.FAMILIES,
    ROUTE_KEYS.REPORTS,
  ],
};

// Unknown/unmapped roles are denied by default (fail closed). This
// deliberately differs from getWorkspaceConfig()'s SUPER_ADMIN fallback,
// which only affects which dashboard *widgets* render — falling back to
// full route access for an unrecognized role would be a security hole.
export function canAccessRoute(role, routeKey) {
  const access = ROLE_ROUTE_ACCESS[role];
  if (!access) return false;
  if (access === ALL_ROUTES) return true;
  return access.includes(routeKey);
}

export function getRouteLabel(routeKey) {
  return ROUTE_LABELS[routeKey] ?? 'this page';
}
