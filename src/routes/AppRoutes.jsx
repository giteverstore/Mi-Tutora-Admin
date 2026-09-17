import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import AdminLayout from '../layouts/AdminLayout';
import PublicLayout from '../layouts/PublicLayout';
import ProtectedRoute from './ProtectedRoute';
import RoleProtectedRoute from './RoleProtectedRoute';
import ErrorBoundary from '../components/common/ErrorBoundary';
import RouteLoadingFallback from '../components/common/RouteLoadingFallback';
import { ROUTE_KEYS } from '../services/routePermissionService';
import Login from '../pages/Login';
import NotFound from '../pages/NotFound';

// Code-split: every protected-area page loads as its own chunk on first visit
// instead of being bundled into the initial app load. Login/NotFound stay
// eager since they're small and needed immediately (no auth/data to wait on).
const Dashboard = lazy(() => import('../pages/Dashboard'));
const Tutors = lazy(() => import('../pages/Tutors'));
const TutorDetailPage = lazy(() => import('../pages/TutorDetailPage'));
const Families = lazy(() => import('../pages/Families'));
const FamilyDetailPage = lazy(() => import('../pages/FamilyDetailPage'));
const Students = lazy(() => import('../pages/Students'));
const StudentDetailPage = lazy(() => import('../pages/StudentDetailPage'));
const Verification = lazy(() => import('../pages/Verification'));
const VerificationDetailPage = lazy(() => import('../pages/VerificationDetailPage'));
const MarketplacePricing = lazy(() => import('../pages/MarketplacePricing'));
const Reports = lazy(() => import('../pages/Reports'));
const ReportDetailPage = lazy(() => import('../pages/ReportDetailPage'));
const Payments = lazy(() => import('../pages/Payments'));
const Analytics = lazy(() => import('../pages/Analytics'));
const PlatformConfig = lazy(() => import('../pages/PlatformConfig'));
const AuditCompliance = lazy(() => import('../pages/AuditCompliance'));

// Wraps a lazy page in both the standard ErrorBoundary (catches render errors
// AND chunk-load failures) and a Suspense fallback shown while its chunk loads.
function LazyPage({ children }) {
  return (
    <ErrorBoundary>
      <Suspense fallback={<RouteLoadingFallback />}>{children}</Suspense>
    </ErrorBoundary>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/login" element={<Login />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<AdminLayout />}>
          {/* Each top-level route group is gated by RoleProtectedRoute once,
              covering its list + detail pages together — the routeKey is the
              only thing that varies; all authorization logic lives in
              routePermissionService.js. */}
          <Route path="/" element={<RoleProtectedRoute routeKey={ROUTE_KEYS.DASHBOARD} />}>
            <Route index element={<LazyPage><Dashboard /></LazyPage>} />
          </Route>

          <Route path="/tutors" element={<RoleProtectedRoute routeKey={ROUTE_KEYS.TUTORS} />}>
            <Route index element={<LazyPage><Tutors /></LazyPage>} />
            <Route path=":id" element={<LazyPage><TutorDetailPage /></LazyPage>} />
          </Route>

          <Route path="/families" element={<RoleProtectedRoute routeKey={ROUTE_KEYS.FAMILIES} />}>
            <Route index element={<LazyPage><Families /></LazyPage>} />
            <Route path=":id" element={<LazyPage><FamilyDetailPage /></LazyPage>} />
          </Route>

          <Route path="/students" element={<RoleProtectedRoute routeKey={ROUTE_KEYS.STUDENTS} />}>
            <Route index element={<LazyPage><Students /></LazyPage>} />
            <Route path=":id" element={<LazyPage><StudentDetailPage /></LazyPage>} />
          </Route>

          <Route path="/verification" element={<RoleProtectedRoute routeKey={ROUTE_KEYS.VERIFICATION} />}>
            <Route index element={<LazyPage><Verification /></LazyPage>} />
            <Route path=":id" element={<LazyPage><VerificationDetailPage /></LazyPage>} />
          </Route>

          <Route path="/marketplace-pricing" element={<RoleProtectedRoute routeKey={ROUTE_KEYS.MARKETPLACE_PRICING} />}>
            <Route index element={<LazyPage><MarketplacePricing /></LazyPage>} />
          </Route>

          <Route path="/reports" element={<RoleProtectedRoute routeKey={ROUTE_KEYS.REPORTS} />}>
            <Route index element={<LazyPage><Reports /></LazyPage>} />
            <Route path=":id" element={<LazyPage><ReportDetailPage /></LazyPage>} />
          </Route>

          <Route path="/payments" element={<RoleProtectedRoute routeKey={ROUTE_KEYS.PAYMENTS} />}>
            <Route index element={<LazyPage><Payments /></LazyPage>} />
          </Route>

          <Route path="/analytics" element={<RoleProtectedRoute routeKey={ROUTE_KEYS.ANALYTICS} />}>
            <Route index element={<LazyPage><Analytics /></LazyPage>} />
          </Route>

          <Route path="/audit" element={<RoleProtectedRoute routeKey={ROUTE_KEYS.AUDIT} />}>
            <Route index element={<LazyPage><AuditCompliance /></LazyPage>} />
          </Route>

          <Route path="/settings" element={<RoleProtectedRoute routeKey={ROUTE_KEYS.PLATFORM_CONFIG} />}>
            <Route index element={<LazyPage><PlatformConfig /></LazyPage>} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default AppRoutes;
