import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import FamilyRestroomOutlinedIcon from '@mui/icons-material/FamilyRestroomOutlined';
import Groups2OutlinedIcon from '@mui/icons-material/Groups2Outlined';
import VerifiedOutlinedIcon from '@mui/icons-material/VerifiedOutlined';
import SellOutlinedIcon from '@mui/icons-material/SellOutlined';
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import InsightsOutlinedIcon from '@mui/icons-material/InsightsOutlined';
import TuneOutlinedIcon from '@mui/icons-material/TuneOutlined';
import PolicyOutlinedIcon from '@mui/icons-material/PolicyOutlined';
import { ROUTE_KEYS } from '../services/routePermissionService';

// routeKey ties each nav item to the centralized route permission config
// (routePermissionService.js) — NavigationDrawer/GlobalSearch filter on it
// instead of embedding their own role checks.
export const navItems = [
  { label: 'Dashboard', path: '/', icon: DashboardOutlinedIcon, routeKey: ROUTE_KEYS.DASHBOARD },
  { label: 'Tutors', path: '/tutors', icon: SchoolOutlinedIcon, routeKey: ROUTE_KEYS.TUTORS },
  { label: 'Family Management', path: '/families', icon: FamilyRestroomOutlinedIcon, routeKey: ROUTE_KEYS.FAMILIES },
  { label: 'Students', path: '/students', icon: Groups2OutlinedIcon, routeKey: ROUTE_KEYS.STUDENTS },
  { label: 'Verification', path: '/verification', icon: VerifiedOutlinedIcon, routeKey: ROUTE_KEYS.VERIFICATION },
  { label: 'Marketplace Pricing', path: '/marketplace-pricing', icon: SellOutlinedIcon, routeKey: ROUTE_KEYS.MARKETPLACE_PRICING },
  { label: 'Reports', path: '/reports', icon: AssessmentOutlinedIcon, routeKey: ROUTE_KEYS.REPORTS },
  { label: 'Payments', path: '/payments', icon: PaymentsOutlinedIcon, routeKey: ROUTE_KEYS.PAYMENTS },
  { label: 'Analytics', path: '/analytics', icon: InsightsOutlinedIcon, routeKey: ROUTE_KEYS.ANALYTICS },
  { label: 'Audit & Compliance', path: '/audit', icon: PolicyOutlinedIcon, routeKey: ROUTE_KEYS.AUDIT },
  { label: 'Platform Config', path: '/settings', icon: TuneOutlinedIcon, routeKey: ROUTE_KEYS.PLATFORM_CONFIG },
];
