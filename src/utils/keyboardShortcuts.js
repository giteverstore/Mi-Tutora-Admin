// Single source of truth for global keyboard shortcuts — used by the
// KeyboardShortcutsProvider's key listener and by ShortcutsHelpDialog.

export const NAV_SHORTCUT_PATHS = {
  d: '/',
  t: '/tutors',
  f: '/families',
  v: '/verification',
  r: '/reports',
};

export const KEYBOARD_SHORTCUTS = [
  { combo: 'Ctrl + K', description: 'Open Command Palette' },
  { combo: '/', description: 'Focus Global Search' },
  { combo: 'Esc', description: 'Close dialogs' },
  { combo: '?', description: 'Show this shortcuts dialog' },
  { combo: 'Ctrl + Shift + D', description: 'Go to Executive Dashboard' },
  { combo: 'Ctrl + Shift + T', description: 'Go to Tutor Operations' },
  { combo: 'Ctrl + Shift + F', description: 'Go to Family Operations' },
  { combo: 'Ctrl + Shift + V', description: 'Go to Verification' },
  { combo: 'Ctrl + Shift + R', description: 'Go to Reports' },
];
