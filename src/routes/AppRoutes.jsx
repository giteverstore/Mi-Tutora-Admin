import { Routes, Route } from 'react-router-dom';
import AdminLayout from '../layouts/AdminLayout';
import PublicLayout from '../layouts/PublicLayout';
import ProtectedRoute from './ProtectedRoute';
import Login from '../pages/Login';
import Dashboard from '../pages/Dashboard';
import Tutors from '../pages/Tutors';
import TutorDetailPage from '../pages/TutorDetailPage';
import Families from '../pages/Families';
import FamilyDetailPage from '../pages/FamilyDetailPage';
import Students from '../pages/Students';
import Verification from '../pages/Verification';
import VerificationDetailPage from '../pages/VerificationDetailPage';
import MarketplacePricing from '../pages/MarketplacePricing';
import Reports from '../pages/Reports';
import ReportDetailPage from '../pages/ReportDetailPage';
import Payments from '../pages/Payments';
import Analytics from '../pages/Analytics';
import PlatformConfig from '../pages/PlatformConfig';
import NotFound from '../pages/NotFound';

function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/login" element={<Login />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<AdminLayout />}>
          <Route path="/" element={<Dashboard />} />

          <Route path="/tutors" element={<Tutors />} />
          <Route path="/tutors/:id" element={<TutorDetailPage />} />

          <Route path="/families" element={<Families />} />
          <Route path="/families/:id" element={<FamilyDetailPage />} />

          <Route path="/students" element={<Students />} />

          <Route path="/verification" element={<Verification />} />
          <Route path="/verification/:id" element={<VerificationDetailPage />} />

          <Route path="/marketplace-pricing" element={<MarketplacePricing />} />

          <Route path="/reports" element={<Reports />} />
          <Route path="/reports/:id" element={<ReportDetailPage />} />

          <Route path="/payments" element={<Payments />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/settings" element={<PlatformConfig />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default AppRoutes;
