import LaunchOutlinedIcon from '@mui/icons-material/LaunchOutlined';
import { navItems } from '../routes/navConfig';
import { registerSearchProvider } from './searchRegistry';

// One command per nav item plus extra quick-action commands
const NAV_COMMANDS = navItems.map((item) => ({
  id: `nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`,
  label: `Open ${item.label}`,
  sublabel: 'Navigation',
  url: item.path,
  icon: item.icon,
}));

const EXTRA_COMMANDS = [
  { id: 'cmd-verification', label: 'Approve Verifications', sublabel: 'Quick action', url: '/verification', icon: LaunchOutlinedIcon },
  { id: 'cmd-reports', label: 'Review Reports', sublabel: 'Quick action', url: '/reports', icon: LaunchOutlinedIcon },
  { id: 'cmd-pricing', label: 'Marketplace Pricing', sublabel: 'Quick action', url: '/marketplace-pricing', icon: LaunchOutlinedIcon },
  { id: 'cmd-settings', label: 'Platform Settings', sublabel: 'Quick action', url: '/settings', icon: LaunchOutlinedIcon },
];

const ALL_COMMANDS = [...NAV_COMMANDS, ...EXTRA_COMMANDS];

function searchCommands(term) {
  const lower = term.toLowerCase();
  return Promise.resolve(
    ALL_COMMANDS.filter((c) => c.label.toLowerCase().includes(lower)).slice(0, 6),
  );
}

export const commandProvider = {
  entity: 'command',
  label: 'Navigate',
  icon: LaunchOutlinedIcon,
  color: 'info',
  search: searchCommands,
  quickItems: NAV_COMMANDS.slice(0, 8),
};

registerSearchProvider(commandProvider);
