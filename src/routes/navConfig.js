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

export const navItems = [
  { label: 'Dashboard', path: '/', icon: DashboardOutlinedIcon },
  { label: 'Tutors', path: '/tutors', icon: SchoolOutlinedIcon },
  { label: 'Family Management', path: '/families', icon: FamilyRestroomOutlinedIcon },
  { label: 'Students', path: '/students', icon: Groups2OutlinedIcon },
  { label: 'Verification', path: '/verification', icon: VerifiedOutlinedIcon },
  { label: 'Marketplace Pricing', path: '/marketplace-pricing', icon: SellOutlinedIcon },
  { label: 'Reports', path: '/reports', icon: AssessmentOutlinedIcon },
  { label: 'Payments', path: '/payments', icon: PaymentsOutlinedIcon },
  { label: 'Analytics', path: '/analytics', icon: InsightsOutlinedIcon },
  { label: 'Platform Config', path: '/settings', icon: TuneOutlinedIcon },
];
