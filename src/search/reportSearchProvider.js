import ReportOutlinedIcon from '@mui/icons-material/ReportOutlined';
import { registerSearchProvider } from './searchRegistry';

// Stub — wire to ReportsRepository when Reports module is built (P2.x)
async function searchReports(term) {
  void term;
  return [];
}

export const reportSearchProvider = {
  entity: 'report',
  label: 'Reports',
  icon: ReportOutlinedIcon,
  color: 'error',
  search: searchReports,
};

registerSearchProvider(reportSearchProvider);
